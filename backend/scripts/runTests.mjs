import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const unitTests = [
    'test/publicRateConfig.test.mjs',
    'test/publicAnalysis.test.mjs',
    'test/numerologyRateStorage.test.mjs',
    'test/timeContext.test.mjs',
    'test/derivedAge.test.mjs',
    'test/calendarConventions.test.mjs',
    'test/conditionalFoundation.test.mjs',
    'test/vnEditorialRecommendation.test.mjs',
    'test/legacyMeaningContent.test.mjs',
    'test/meaningV2.test.mjs',
    'test/knowledgeProjection.test.mjs',
    'test/knowledgeProjectionTrust.test.mjs',
    'test/knowledgeProjectionV2.test.mjs',
    'test/knowledgeProjectionV2Supporting.test.mjs',
    'test/knowledgeProjectionLive.test.mjs',
    'test/numerologyCore.test.mjs',
    'test/numerologyAdvanced.test.mjs',
    'test/numerologyPinnacles.test.mjs',
    'test/numerologyCharts.test.mjs',
    'test/numerologyIndicators.test.mjs',
    'test/numerologyContent.test.mjs',
    'test/engine.test.mjs',
    'test/calculationAudit.test.mjs',
    'test/independentProperties.test.mjs',
    'test/independentEligibility.test.mjs',
    'test/independentFormation.test.mjs',
    'test/calendarUtc7Oracle.test.mjs',
    'test/semanticRegressionV2.test.mjs',
    'test/contradictionRegressionV2.test.mjs',
    'test/conditionalBoundariesV2.test.mjs',
    'test/calendarBoundaryExtensionV1.test.mjs',
    'test/semanticScenarioV1.test.mjs',
    'test/semanticReliabilityV1.test.mjs',
    'test/semanticShadowDifferential.test.mjs',
    'test/semanticShadowAdversarial.test.mjs',
    'test/adjudicationShadowOracle.test.mjs',
    'test/adjudicationHardeningAudit.test.mjs',
    'test/verificationMutationHarness.test.mjs',
    'test/placement.tables.test.mjs',
    'test/combinationMatch.test.mjs',
    'test/palaceRelation.test.mjs',
    'test/normalizeChart.test.mjs',
    'test/aliasParity.test.mjs',
    'test/ruleEngine.test.mjs',
    'test/provenance.test.mjs',
    'test/knowledgeValidate.test.mjs',
    'test/safeErrorLog.test.mjs',
    'test/apiErrors.test.mjs',
    'test/evidenceV3.test.mjs',
    'test/interpretationPipeline.test.mjs',
    'test/contradictionHandling.test.mjs',
    'test/claimSemanticsContract.test.mjs',
    'test/semanticCondition.test.mjs',
    'test/semanticQualifiers.test.mjs',
    'test/brightnessProfiles.test.mjs',
    'test/claimTraceability.test.mjs',
    'test/decisionQueue.test.mjs',
    'test/semanticContradiction.test.mjs',
    'test/semanticDiagnostics.test.mjs',
    'test/semanticHardening.test.mjs',
    'test/shadowEvaluation.test.mjs',
    'test/shadowRelations.test.mjs',
    'test/shadowDifferential.test.mjs',
    'test/interpretationBinding.test.mjs',
    'test/interpretationApplicability.test.mjs',
    'test/claimReleaseInvariant.test.mjs',
    'test/evaluatorBoundary.test.mjs',
    'test/conditionalOperators.test.mjs',
    'test/sourcePalaceBinding.test.mjs',
    'test/sourcePalaceInterpretation.test.mjs',
    'test/sourcePalaceQuan.test.mjs',
    'test/sourcePalacePhucCoCu.test.mjs',
    'test/sourcePalaceTaiTuViPha.test.mjs',
    'test/sourcePalaceQuanMao.test.mjs',
    'test/sourcePalaceFoundational.test.mjs',
    'test/sourcePalaceFamily.test.mjs',
    'test/sprint11bInterpretation.test.mjs',
    'test/sprint11c12Evidence.test.mjs',
    'test/knowledgeCoverage.test.mjs',
    'test/wholeChart.test.mjs',
    'test/timeEngine.test.mjs',
    'test/modernMajorBinding.test.mjs',
    'test/modernMajor.test.mjs',
    'test/modernMajorStemBinding.test.mjs',
    'test/modernMajorStem.test.mjs',
    'test/modernMajorMutagenBinding.test.mjs',
    'test/modernMajorMutagen.test.mjs',
    'test/modernMinorBinding.test.mjs',
    'test/modernMinor.test.mjs',
    'test/thienDuc.test.mjs',
    'test/fixtureClasses.test.mjs',
    'test/knowledgeCatalog.test.mjs',
    'test/sourceHygiene.test.mjs',
    'test/crossReview.test.mjs',
    'test/decisionRegistry.test.mjs',
    'test/storedDecision.test.mjs',
    'test/decisionIntegrity.test.mjs',
    'test/sourceBinding.test.mjs',
    'test/internalSlice.test.mjs',
    'test/crossReviewNegatives.test.mjs',
    'test/combinationBatch.test.mjs',
    'test/combinationResearch.test.mjs',
    'test/sprint9cDiscovery.test.mjs',
    'test/sprint9Adjudication.test.mjs',
    'test/formulaV1.test.mjs',
    'test/formationConsistency.test.mjs',
    'test/formationIntegration.test.mjs',
    'test/sprint9Closure.test.mjs',
    'test/conditionEval.test.mjs',
    'test/qualityEdges.test.mjs',
    'test/perfSmoke.test.mjs'
];

export const integrationTests = [
    'test/semanticShadowIsolation.integration.test.mjs',
    'test/publicApiSecurity.integration.test.mjs',
    'test/numerologyRateCapacity.integration.test.mjs',
    'test/apiPrivacy.integration.test.mjs',
    'test/timeContext.integration.test.mjs',
    'test/conditionalFoundation.integration.test.mjs',
    'test/sourcePalaceFoundationalApi.test.mjs',
    'test/sourcePalaceFamilyApi.test.mjs',
    'test/structuredAnalysisContract.integration.test.mjs',
    'test/modernMajorApi.test.mjs',
    'test/modernMajorStemApi.test.mjs',
    'test/modernMajorMutagenApi.test.mjs',
    'test/modernMinorApi.test.mjs',
    'test/numerologyApi.test.mjs',
    'test/numerologyRateLimit.test.mjs',
    'test/combinationRoute.integration.test.mjs',
    'test/sqlite.test.mjs',
    'test/legacyMeaningSeed.test.mjs',
    'test/meaningRouteCompat.integration.test.mjs',
    'test/meaningV2.integration.test.mjs',
    'test/knowledgeProjectCli.integration.test.mjs',
    'test/knowledgeProjectOperations.integration.test.mjs',
    'test/knowledgeProjectionV2.integration.test.mjs',
    'test/knowledgeProjectionV2Supporting.integration.test.mjs',
    'test/knowledgePrototype.test.mjs',
    'test/knowledgeQuery.test.mjs',
    'test/narrator.test.mjs',
    'test/chartGenerate.test.mjs',
    'test/httpApi.test.mjs',
    'test/pcAcceptance.test.mjs',
    'test/logPrivacy.integration.test.mjs'
];

const checks = [
    ['node', ['--check', 'src/scripts/migrate.js']]
];

function run(command, args) {
    const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', shell: false });
    if (result.status !== 0) process.exit(result.status || 1);
}

const mode = process.argv[2] || 'all';
const files = mode === 'unit'
    ? unitTests
    : mode === 'integration'
        ? integrationTests
        : [...unitTests, ...integrationTests];

for (const file of files) run('node', [file]);
if (mode === 'all' || mode === 'ci') {
    for (const [command, args] of checks) run(command, args);
}

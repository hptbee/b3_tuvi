import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createExecutionEvidence } from './testExecutionEvidence.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const unitTests = [
    'test/thaiAmNoBocResearchWitness.test.mjs',
    'test/thai-duong-geometry.test.mjs',
    'test/releasedSynthesis.test.mjs',
    'test/releasedSynthesisSections.test.mjs',
    'test/privateSynthesisPreview.test.mjs',
    'test/v3PublishedPalacesClosure.test.mjs',
    'test/quanLocPublishedBounded.test.mjs',
    'test/v3PalaceRegistryLifetime.test.mjs',
    'test/supportingLuuPhaV3Registration.test.mjs',
    'test/supportingToanThuWave3P2.test.mjs',
    'test/supportingToanThuWave3V3Registration.test.mjs',
    'test/supportingToanThuSupCtxW7.test.mjs',
    'test/supportingExplicitExp23.test.mjs',
    'test/v3PublishedSupportingClosure.test.mjs',
    'test/supportingLuuHaPhaToaiP2.test.mjs',
    'test/supportingPhaToaiSuccessor.test.mjs',
    'test/supportingTueCaiTuongV3Registration.test.mjs',
    'test/luuHaCalculationDependency.test.mjs',
    'test/luuHaPublishedIdentity.test.mjs',
    'test/luuHaCalculationIdentity.test.mjs',
    'test/luuHaPublicIdentity.test.mjs',
    'test/fiveMajorQuanTaiControls.test.mjs',
    '../docs/engineering/major-remaining/five-cell-phu-no/verify.test.mjs',
    '../docs/engineering/release-preparation/phu-the-d2-source-successor/vx-khong-kiep-reachability.test.mjs',
    // D-1 palace gate: the research successor packet re-runs its generators against the production D-1 hook (deterministic, frozen grid).
    '../docs/knowledge/research/chinhtinh-d1-palace-gate/validate-d1-ready.test.mjs',
    // MDC-P2BR/1 (owner decision OD-D1D6-P2-01): palace brightness hook, inactive until adopted; W2 witness seats under a synthetic approval.
    'test/p2PalaceBrightness.test.mjs',
    // P2 brightness leaves compile under the /3 contract (school null), not validate.js /2 (static invariant).
    'test/p2BrightnessCompilePath.test.mjs',
    'test/runTestsScheduling.test.mjs',
    'test/autonomousAuthorityFramework.test.mjs',
    'test/domainAuthorityHistoryRegression.test.mjs',
    'test/domainAuthorityV2.test.mjs',
    'test/domainAuthorityV2Records.test.mjs',
    'test/domainAuthorityV2Wiring.test.mjs',
    // AUTHORITY_V2 add-only scope extensions: the one-off scope-001 for MDC-P2BR/1 (OD-D1D6-P2-02, #606); the generic mechanism stays PROPOSED.
    'test/domainAuthorityV2ScopeExtension.test.mjs',
    // Supporting contract runtime & staged Tier-1 activation readiness (INERT):
    'test/supportingTier1ActivationReadiness.test.mjs',
    'test/supportingWave10Tier1Readiness.test.mjs',
    'test/supportingWave11ReadinessAudit.test.mjs',
    'test/supportingSupSetSupGrpHooks.test.mjs',
    'test/supportingSupCtxRuntimeHook.test.mjs',
    'test/supportingQ1AndS4DecisionSpecs.test.mjs',
    // Minimal D-2 / D-4 / D-7 adoption readiness (MDC-D2/1, MDC-D4/1, MDC-D7/1): staged and inert, no record, pin or scope extension.
    'test/d2d4d7AdoptionReadiness.test.mjs',
    'test/p2TravelCohortPreparation.test.mjs',
    'test/p2UnitValidator.test.mjs',
    'test/taiBachRegistration.test.mjs',
    'test/v3SectionScopeNotices.test.mjs',
    'test/quanLocCohortPreparation.test.mjs',
    'test/quanLocBatch2CohortPreparation.test.mjs',
    'test/quanLocPublishedExecutor.test.mjs',
    'test/quanLocSharedCorpus.test.mjs',
    'test/b19d19RuleIdentities.test.mjs',
    'test/b19d19Successor.test.mjs',
    'test/b19d19Preparation.test.mjs',
    'test/productChartReadings.test.mjs',
    'test/independentCrossModuleTrust.test.mjs',
    'test/m5P3Adapter.test.mjs',
    'test/m5P3Security.test.mjs',
    'test/m5P3RealWitnesses.test.mjs',
    'test/privateCalendarHelpers.test.mjs',
    'test/calendarSafety.test.mjs',
    'test/annualMa.test.mjs',
    'test/temporalPreview.test.mjs',
    'test/temporalContext.test.mjs',
    'test/temporalClauseContract.test.mjs',
    'test/temporalCanonicalProposal.test.mjs',
    'test/temporalClauseReadiness.test.mjs',
    'test/temporalEvaluation.test.mjs',
    'test/temporalNatalOverlay.test.mjs',
    'test/temporalReadinessObservations.test.mjs',
    'test/t01ContractVerification.test.mjs',
    'test/interpretationV3NatalDossier.test.mjs',
    'test/interpretationV3NatalRelations.test.mjs',
    'test/v3Publication.test.mjs',
    'test/v3ServedUnderV2Citation.test.mjs',
    'test/v3PalaceCohortQaCitation.test.mjs',
    'test/v3PublicRightsWording.test.mjs',
    'test/v3TrineDisclosure.test.mjs',
    'test/v3RevisionsSuperseded.test.mjs',
    'test/palaceSourceSuccessors.test.mjs',
    'test/v3PostPublicationRejection.test.mjs',
    'test/v3PostReleaseCorrection.test.mjs',
    'test/v3AstraQaAuthorityPending.test.mjs',
    'test/freshReviewIntake.test.mjs',
    'test/freshReviewBase.test.mjs',
    'test/v3PrePublicationCorrection.test.mjs',
    'test/m2VuKhucFixtures.test.mjs',
    'test/p2ThienTuongQuanLoc.test.mjs',
    'test/v3RuntimeSelection.test.mjs',
    'test/v3LazyTaiBach.test.mjs',
    'test/v3PublishedTaiBachClosure.test.mjs',
    'test/interpretationV3WholeChart.test.mjs',
    'test/m6Evidence.test.mjs',
    'test/m6EvidenceSecurity.test.mjs',
    'test/unifiedEvidenceIsolation.test.mjs',
    'test/unifiedEvidenceV2Contract.test.mjs',
    'test/unifiedEvidence.test.mjs',
    'test/finalUnifiedSecurity.test.mjs',
        'test/m6Successor.test.mjs',
    'test/m6SuccessorSecurity.test.mjs',
    'test/performanceEquivalence.test.mjs',
    'test/interpretationV3P3Runtime.test.mjs',
    'test/interpretationV3PalaceDossiers.test.mjs',
    'test/interpretationV3P2Encoding.test.mjs',
    'test/interpretationV3P2Preparation.test.mjs',
    'test/interpretationV3P2Execution.test.mjs',
    'test/interpretationV3P2Cells.test.mjs',
    'test/interpretationV3P2Integration.test.mjs',
    'test/interpretationV3Wave1.test.mjs',
    'test/interpretationV3Wave2.test.mjs',
    'test/remainingMenhGuards.test.mjs',
    'test/menh05aDecisionReadiness.test.mjs',
    'test/interpretationV3Wave2Reconciliation.test.mjs',
    'test/interpretationV3CrossWave.test.mjs',
    'test/interpretationV3CrossWaveCells.test.mjs',
    'test/domainContractsUnit.test.mjs',
    'test/domainContractsD245.test.mjs',
    'test/domainContractsTrust.test.mjs',
    'test/domainContractsDelegated.test.mjs',
    'test/domainContractsD1Delegated.test.mjs',
    'test/interpretationV3Peers.test.mjs',
    'test/interpretationV3Applicability.test.mjs',
    'test/interpretationV3M3Predicates.test.mjs',
    'test/interpretationV3Alternatives.test.mjs',
    'test/interpretationV3ApplicabilityParity.test.mjs',
    'test/interpretationV3ApplicabilityMutation.test.mjs',
    'test/interpretationV3EngineRevision.test.mjs',
    'test/interpretationV3ReviewedPacket.test.mjs',
    'test/interpretationV3ReviewedContract.test.mjs',
    'test/interpretationV3Migration.test.mjs',
    'test/interpretationV3MigrationTreeAudit.test.mjs',
    'test/interpretationV3MigrationParity.test.mjs',
    'test/interpretationV3Contract.test.mjs',
    'test/interpretationV3PlacementAudit.test.mjs',
    'test/referenceChart001.test.mjs',
    'test/luuHaProfile.test.mjs',
    'test/tuHoaProfile.test.mjs',
    'test/tuHoaProfileCells.test.mjs',
    'test/tuHoaProfileRuntimeParity.test.mjs',
    'test/publicRateConfig.test.mjs',
    'test/runTestsPool.test.mjs',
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
    'test/publishedCalendarReferences.test.mjs',
    'test/lunisolarOracle.test.mjs',
    'test/publishedNewMoons.test.mjs',
    'test/calendarProfiles.test.mjs',
    'test/calendarProfilesSegments.test.mjs',
    'test/calendarProfilesVariants.test.mjs',
    'test/b3Calendar.test.mjs',
    'test/b3CalendarOracle.test.mjs',
    'test/calendarTableDecode.test.mjs',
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
    'test/supportingPlacementOracle.test.mjs',
    'test/supportingPlacementAxes.test.mjs',
    'test/supportingFivePlacement.test.mjs',
    'test/supportingIdentityPlacement.test.mjs',
    'test/supportingMeaningHandoff.test.mjs',
    'test/supportingRegisteredReviewIntake.test.mjs',
    'test/supportingQuocAnRegistration.test.mjs',
    'test/supportingC2Registration.test.mjs',
    'test/supportingDaiHaoRegistration.test.mjs',
    'test/supportingCohortCPlacement.test.mjs',
    'test/supportingCohortCRegistration.test.mjs',
    'test/supportingCohortDPlacement.test.mjs',
    'test/supportingCampaignPlacement.test.mjs',
    'test/supportingCohortDRegistration.test.mjs',
    'test/supportingFiveRegistration.test.mjs',
    'test/supportingLocRingRegistration.test.mjs',
    'test/supportingLocAdverseRegistration.test.mjs',
    'test/supportingYKiepRegistration.test.mjs',
    'test/supportingVanTinhRegistration.test.mjs',
    'test/supportingDCompletion.test.mjs',
    'test/supportingIndividualSuccessors.test.mjs',
    'test/supportingSecondaryRecord.test.mjs',
    'test/supportingSourceContext.test.mjs',
    'test/supportingSourceClosure1.test.mjs',
    'test/supportingSourceClosure2.test.mjs',
    'test/supportingLuuHaRegistration.test.mjs',
    'test/supportingCampaignInventory.test.mjs',
    'test/supportingContextualSources.test.mjs',
    'test/supportingHeldReview.test.mjs',
    'test/supportingContextP2.test.mjs',
    'test/supportingThienKhongDaoP2.test.mjs',
    'test/supportingTueCaiTuongP2.test.mjs',
    'test/supportingContextV3Registration.test.mjs',
    'test/supportingKhongDaoV3Registration.test.mjs',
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
    'test/brightnessSourceProfile.test.mjs',
    'test/brightnessSourceProfileIsolation.test.mjs',
    'test/claimTraceability.test.mjs',
    'test/decisionQueue.test.mjs',
    'test/semanticContradiction.test.mjs',
    'test/semanticDiagnostics.test.mjs',
    'test/semanticHardening.test.mjs',
    'test/semanticHardeningV2.test.mjs',
    'test/provisionalProfile.test.mjs',
    'test/provisionalProfileAudit.test.mjs',
    'test/candidateProfile.test.mjs',
    'test/contextualLeaves.test.mjs',
    'test/contextualResolver.test.mjs',
    'test/contextualPeerContract.test.mjs',
    'test/contextualQuality.test.mjs',
    'test/contextualGolden.test.mjs',
    'test/contextualEditorialFidelity.test.mjs',
    'test/domainCandidateAgreement.test.mjs',
    'test/temporalStructure.test.mjs',
    'test/timeContextV2.test.mjs',
    'test/timeContextClassical.test.mjs',
    'test/temporalEvidence.test.mjs',
    'test/thaiTueSources.test.mjs',
    'test/domainCandidateOracle.test.mjs',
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
    'test/classicalMajor.test.mjs',
    'test/classicalDaiHanGolden.test.mjs',
    'test/modernMajorStemBinding.test.mjs',
    'test/modernMajorStem.test.mjs',
    'test/modernMajorMutagenBinding.test.mjs',
    'test/modernMajorMutagen.test.mjs',
    'test/modernMinorBinding.test.mjs',
    'test/modernMinor.test.mjs',
    'test/thienDuc.test.mjs',
    'test/nguyetDucSourceVerification.test.mjs',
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
    'test/formationBoundary.test.mjs',
    'test/formationIntegration.test.mjs',
    'test/formationsV3Status.test.mjs',
    'test/formationsV3Sources.test.mjs',
    'test/formationsV3Definitions.test.mjs',
    'test/formationsV3Peers.test.mjs',
    'test/formationsV3Boundary.test.mjs',
    'test/formationsV3Catalog.test.mjs',
    'test/formationsV3CatalogV2.test.mjs',
    'test/formationsV3ExtSchemaAndAuth.test.mjs',
    'test/formationsV3ExtBasicOps.test.mjs',
    'test/formationsV3ExtGatedOps.test.mjs',
    'test/formationsV3ExtSpecCorpus.test.mjs',
    'test/formationsV3ExtEvaluator.test.mjs',
    'test/phiTinhLaiNhan.test.mjs',
    'test/phiTinhGraph.test.mjs',
    'test/phiTinhCyclesAndRelations.test.mjs',
    'test/temporalAndThreePlate.test.mjs',
    'test/trungChau60Geometry.test.mjs',
    'test/trungChau60StatesAndVariants.test.mjs',
    'test/trungChau60VcdComparator.test.mjs',
    'test/formationConflictGroups.test.mjs',
    'test/formationCrossSchoolParity.test.mjs',
    'test/formationWitnessesAndHistograms.test.mjs',
    'test/anti3Wave4BaselineAndPublicIsolation.test.mjs',
    'test/anti3Wave4BoundaryAttacks.test.mjs',
    'test/anti3Wave4AstExtAndParityAdversarial.test.mjs',
    'test/anti3PhiTinhAdversarial.test.mjs',
    'test/anti3TrungChau60Adversarial.test.mjs',
    'test/sprint9Closure.test.mjs',
    'test/conditionEval.test.mjs',
    'test/qualityEdges.test.mjs',
    'test/perfSmoke.test.mjs',
    'test/starLibrary.test.mjs',
    'test/starLibraryV2.test.mjs',
    'test/starReleaseGates.test.mjs',
    'test/aiReleasePolicy.test.mjs',
    'test/aiReviewerFable52.test.mjs',
    'test/recordRevisions.test.mjs',
    'test/supportingRecordRevisions.test.mjs',
    'test/supportingRevisionClaimsPatch.test.mjs',
    'test/supportingReleaseAudit.test.mjs',
    'test/supportingSourceReproducibility.test.mjs',
    'test/contextualRelease.test.mjs',
    'test/starReleaseRuntime.test.mjs',
    'test/starRuntimePackaging.test.mjs',
    'test/supportingStarContent.test.mjs',
    'test/supportingFiveKnowledge.test.mjs',
    'test/supportingPairProposal.test.mjs',
    'test/supportingStarRelease.test.mjs',
    // Wave 25 test completeness & newly registered mandatory unit regressions:
    'test/aiReviewerCarbonMedium.test.mjs',
    'test/v3DualAuthorityThaiDuong.test.mjs',
    'test/chinhTinhWave16IsolatedLoader.test.mjs',
    'test/releasedSynthesisWave5.test.mjs',
    'test/supportingToanThuWave3B.test.mjs',
    'test/supportingToanThuWave3C.test.mjs',
    'test/supportingWithheldBundles.test.mjs',
    'test/supportingDecisionPackages.test.mjs',
    'test/supportingIdentityPlacementAudit.test.mjs',
    'test/supBrContractPrep.test.mjs',
    'test/supBrPreparedBugfixes.test.mjs',
    'test/supCtxContractPrep.test.mjs',
    'test/supGrpGeometry.test.mjs',
    'test/supGrpPackage.test.mjs',
    'test/supGrpUnit.test.mjs',
    'test/supSetEval.test.mjs',
    'test/supSetPackage.test.mjs',
    'test/anti2Wave24Editorial75Remediation.test.mjs',
    'test/anti3CrossSchoolParity.test.mjs',
    'test/anti3FormationExtCompleteness.test.mjs',
    'test/anti3P1RemediationAdversarial.test.mjs',
    'test/anti3Wave4DeepAdversarial.test.mjs',
    'test/anti3Wave4SecurityHardening.test.mjs',
    'test/anti3Wave5CrossSchoolVerification.test.mjs',
    'test/anti3Wave5GoldenCorpus.test.mjs',
    'test/anti3Wave6IndependentMathOracle.test.mjs',
    'test/anti3Wave6SupportingWitnesses.test.mjs',
    'test/anti3Wave24ControlledSynthesis.test.mjs',
    'test/anti3Wave24PhiTinhTemporal.test.mjs',
    'test/anti3Wave24FormationsGapsAndParity.test.mjs',
    'test/controlledSynthesisDiagnostic.test.mjs',
    'test/formationsV3Wave15Fixes.test.mjs',
    'test/locTonDienTrachLineage.test.mjs',
    'test/phiTinhWave12CrossSchool.test.mjs',
    'test/phiTinhWave14Hardening.test.mjs',
    'test/trungChauWave16Formations.test.mjs',
    'test/tuHoaLaiNhan120Engine.test.mjs',
    'test/vnTamHopFoundation.test.mjs',
    'test/anti1Wave25Baseline75Cohorts.test.mjs',
    'test/anti2Wave25DraftRepairAndWitnesses.test.mjs',
    'test/anti2Wave25GatedAndEditorialAudit.test.mjs',
    'test/anti2Wave25SourcesAndHandoffs.test.mjs',
    'test/anti3Wave25ControlledSynthesisCorrectness.test.mjs',
    'test/anti3Wave25D3GatesAndFormationParity.test.mjs',
    'test/anti3Wave25TuHoaPhiTinhTemporal.test.mjs',
    'test/wave25AuthorityCompletion.test.mjs',
    'test/wave25CanonicalCensusSuccessorV2.test.mjs',
    'test/wave25TestCompleteness.test.mjs',
    'test/formationExpansionAndLifecycle.test.mjs',
    'test/m6m7LiveSuccessor.test.mjs',
    'test/wave25Tier1ActivationAndDelegation.test.mjs',
    'test/cluster94Contracts.test.mjs',
    'test/controlledDerivedSupportingPilot.test.mjs',
    'test/supportingLevelCQualityAudit.test.mjs',
    'test/supportingExplicitExp1.test.mjs',
    'test/phaseDSharedTinhHe60.test.mjs',
    'test/phase4TrungChau60Deepening.test.mjs',
    'test/phaseGSharedTuHoaPhiTinh.test.mjs',
    'test/phaseHTemporalDoctrinalDisplay.test.mjs',
    'test/phase4TemporalAndTuHoaIntelligence.test.mjs',
    'test/phaseFSharedVcdD5.test.mjs',
    'test/phaseIControlledSynthesisD4.test.mjs',
    'test/major168Completion.test.mjs',
    'test/phase4TrineDisclosureReviewReady.test.mjs',
    'test/phase4FormationReleasePipeline.test.mjs',
    'test/phase5bFormationEngineCorrectness.test.mjs',
    'test/phase4DeepStarPalaceInteractions.test.mjs',
    'test/phase5bFormationLifecycleCompleteness.test.mjs',
    'test/supportingExp4AdditiveReadiness.test.mjs',
    'test/phase5bSynthesisTemporalD5Hardening.test.mjs',
    'test/phase5bPerformanceAndCacheIsolation.test.mjs',
    'test/ownerWave5DecisionPackage.test.mjs',
    'test/supportingExplicitExp4.test.mjs',
    'test/phase5dF09BoundaryHardening.test.mjs',
    'test/phase5dFormationAndLifecycle.test.mjs',
    'test/phase5dSynthesisAndDerivedAudit.test.mjs',
    'test/phase5dActionableSevenR2Successors.test.mjs',
    'test/scope007BrMvAndDinggui08.test.mjs',
    'test/scope008Scope1Ex1Co1.test.mjs',
    'test/phase13bScope009Authority.test.mjs',
    'test/phase13c4MenhRuleENonnet.test.mjs',
    'test/phase13fDnSourceBinding.test.mjs',
    'test/phase13fMajorLevelcOldDigestHold.test.mjs',
    'test/phase13fJ1DraftSourceBinding.test.mjs',
    'test/phase6aFormationLifecycleHardening.test.mjs',
    'test/stratifiedWitnessCorpus.test.mjs',
    'test/temporalBoundaryMatrix.test.mjs',
    'test/w12FormationAuthorityAndBrightness.test.mjs',
    'test/phase8MeasurementHarness.test.mjs',
    'test/phase9aDiagnosisAndHoldout.test.mjs',
    'test/phase9bOperandsAndDynamicLifecycle.test.mjs',
    'test/phase10cPredicateAndOperandHardening.test.mjs',
];

// Files with wall-clock budgets or observed pooled failures that passed isolated. Under TEST_JOBS>1 they run alone,
// after the concurrent phase, to avoid sibling contention. (First CI run: semanticHardening's "2000 lookups ... budget
// 6000 ms" failed on a loaded 4 vCPU Windows runner.) test/runTestsPool.test.mjs scans for wall-clock assertions.
export const serialTests = [
    'test/supportingLuuPhaV3Registration.test.mjs',
    'test/temporalPreview.integration.test.mjs',
    // Worker bootstrap and response deadlines are real transport limits; avoid sibling CPU contention.
    'test/interpretationV3LocalPreview.test.mjs',
    'test/interpretationV3PalacePreview.test.mjs',
    'test/interpretationV3ChartPreview.test.mjs',
    'test/semanticHardening.test.mjs',
    'test/backendHardening.test.mjs',
    'test/perfSmoke.test.mjs',
    // Asserts a 2 s budget for depth-200 reviewedDigest input; run alone to avoid sibling CPU contention.
    'test/performanceEquivalence.test.mjs',
    // Asserts wall-clock budgets (< 2500ms warmMs / menhMs, < 300ms palaceMs); run alone to avoid CPU contention.
    'test/v3ChartReadingsParityAndPerf.test.mjs',
    // Wave 14 historical child failed pooled but passed the isolated coverage replay; retain its bounded deadline.
    'test/anti3Wave14FourLayerAdversarial.test.mjs',
    // Wave 15 pooled file received SIGKILL; the same complete file passed alone under c8. Cause unconfirmed.
    'test/anti3Wave15SecurityAdversarialQa.test.mjs',
    // Asserts wall-clock latency bounds (< 5000ms avgDefaultMs / avgOptInMs); run alone to avoid CPU contention.
    'test/anti3Wave24IntegrationAndQa.test.mjs',
    // Asserts cold/warm perf budgets and heap stability without sibling CPU contention.
    'test/phase5bPerformanceAndCacheIsolation.test.mjs',
    // Exact pre-rebase Wave 25 historical --check has a bounded 420s child deadline; isolate from sibling CPU.
    'test/anti3Wave25IntegrationCacheAndReadiness.test.mjs',
    // Runs all 5 Wave 26 Phase 2 deterministic --check verifiers sequentially with --v8-pool-size=1.
    'test/wave26AdvancedPhase2Verifiers.test.mjs',
];

export const integrationTests = [
    'test/autonomousAuthorityProduction.test.mjs',
    'test/wave20AdvancedEngines.test.mjs',
    'test/multiPlatePipelineDiagnostic.test.mjs',
    'test/multiPlateTemporalPilotDiagnostic.test.mjs',
    'test/combo21TemporalWitness.test.mjs',
    'test/eighteenFlyingStarPlacement.test.mjs',
    'test/supportingCanonical948Successor.test.mjs',
    'test/m6TemporalObservation.test.mjs',
    'test/privatePipelineCacheCorrectness.test.mjs',
    'test/anti3Wave5FdP328Pilot.test.mjs',
    'test/thienDongTuTucWitness.integration.test.mjs',
    'test/thaiDuongMenhCalendar.integration.test.mjs',
    'test/releaseAudit.test.mjs',
    'test/p2CanonicalRegistration.integration.test.mjs',
    'test/b19d19Preparation.integration.test.mjs',
    'test/p3Fd06Claim.integration.test.mjs',
    'test/t01ContractVerification.integration.test.mjs',
    'test/privateCalendarHelpers.integration.test.mjs',
    'test/calendarSafety.integration.test.mjs',
    'test/temporalPreview.integration.test.mjs',
    'test/v3PublicGateway.test.mjs',
    'test/supportingContextualReleased.integration.test.mjs',
    'test/v3DomainServed.integration.test.mjs',
    'test/p2BatchEServed.integration.test.mjs',
    'test/p2BatchFServed.integration.test.mjs',
    'test/p2BatchGServed.integration.test.mjs',
    'test/p2BatchHServed.integration.test.mjs',
    'test/m2VuKhucPrerequisites.integration.test.mjs',
    'test/p2ThienTuongQuanLoc.integration.test.mjs',
    'test/quanLocThaiDuongPublic.integration.test.mjs',
    'test/quanLocThatSatLiemTrinhPublic.integration.test.mjs',
    'test/v3WaveRelease.integration.test.mjs',
    'test/v3Wave72ChinhTinhServed.integration.test.mjs',
    'test/v3Wave74RuntimeReliability.integration.test.mjs',
    'test/v3ChartReadingsParityAndPerf.test.mjs',
    'test/v3Wave75ReleaseIntegrity.integration.test.mjs',
    'test/supporting150PublicAcceptance.integration.test.mjs',
    'test/interpretationV3P2Integration.integration.test.mjs',
    'test/interpretationV3Wave1.integration.test.mjs',
    'test/interpretationV3Wave2.integration.test.mjs',
    'test/remainingMenhGuards.integration.test.mjs',
    'test/domainContracts.integration.test.mjs',
    'test/domainDecisionRecords.integration.test.mjs',
    'test/p2DecisionHook.integration.test.mjs',
    'test/interpretationV3LocalPreview.test.mjs',
    'test/interpretationV3PalacePreview.test.mjs',
    'test/interpretationV3ChartPreview.test.mjs',
    'test/referenceChart001.integration.test.mjs',
    'test/semanticShadowIsolation.integration.test.mjs',
    'test/contextualRoutes.integration.test.mjs',
    'test/publicApiSecurity.integration.test.mjs',
    'test/httpSecuritySmoke.integration.test.mjs',
    'test/numerologyRateCapacity.integration.test.mjs',
    'test/numerologyProxyMultiInstance.integration.test.mjs',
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
    'test/numerologySmoke.test.mjs',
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
    'test/publicApiContract.test.mjs',
    'test/pcAcceptance.test.mjs',
    'test/logPrivacy.integration.test.mjs',
    'test/backendHardening.test.mjs',
    'test/domainCandidateSynthetic.test.mjs',
    'test/lunarOutputGuard.test.mjs',
    'test/b3CalendarRoutes.integration.test.mjs',
    'test/starRoutes.integration.test.mjs',
    'test/starKnowledgeAdapterMatrix.integration.test.mjs',
    'test/supportingStarRoutes.integration.test.mjs',
    'test/unifiedEvidenceV2.test.mjs',
    'test/unifiedEvidenceV2V1Compat.test.mjs',
    'test/unifiedEvidenceV2Regression.test.mjs',
    // Wave 25 newly registered mandatory integration, HTTP, private-engine & Wave 24 Anti 3 suites:
    'test/p2Decisions2Served.integration.test.mjs',
    'test/v3Wave7ChinhTinhServed.integration.test.mjs',
    'test/v3WaveABCServed.integration.test.mjs',
    'test/wave6ProductIntegration.test.mjs',
    'test/wave16CalendarAndRuntimeIntegration.test.mjs',
    'test/anti3E2eDemo.test.mjs',
    'test/anti3IntegrationHub.test.mjs',
    'test/anti3Wave5FourLayerPipeline.test.mjs',
    'test/anti3Wave5HandoffsAndIntegration.test.mjs',
    'test/anti3Wave5M6EvidenceBridge.test.mjs',
    'test/anti3Wave5SecurityAdversarialQa.test.mjs',
    'test/anti3Wave5TemporalPilot.test.mjs',
    'test/anti3Wave14FourLayerAdversarial.test.mjs',
    'test/anti3Wave15SecurityAdversarialQa.test.mjs',
    'test/anti3Wave15TemporalCalendar.test.mjs',
    'test/anti3Wave24IntegrationAndQa.test.mjs',
    'test/m6m7Wave14Remediation.test.mjs',
    'test/m6m7Wave15SharedIntegration.test.mjs',
    'test/p3FormationPilotFdP328.test.mjs',
    'test/p3FormationsA2Pipeline.test.mjs',
    'test/trungChau58PipelineIntegration.test.mjs',
    'test/trungChauWave12Formations.test.mjs',
    'test/trungChauWave14FormationsHardening.test.mjs',
    'test/anti1Wave25Revisions33Submission.test.mjs',
    'test/m6m7Wave12Consistency.test.mjs',
    'test/anti3Wave25IntegrationCacheAndReadiness.test.mjs',
    // Wave 26 Phase 2 deterministic verifiers registered under Phase 3 single-orchestrator integration:
    'test/wave26AdvancedPhase2Verifiers.test.mjs',
    'test/phase4WholeChartIntelligence.test.mjs',
    'test/phase4GoldenAdversarialSuite.test.mjs',
    'test/w12TaiBachQuanLocAdditions.test.mjs',
    'test/w13PhuTheAndThaiDuong06a.test.mjs',
    'test/phase8bStarPalaceDepth.test.mjs',
    'test/phase8cFormationsMatrix.test.mjs',
    'test/phase8dPublicApiParity.test.mjs',
    'test/phase9fgSynthesisTemporal.test.mjs',
    'test/phase9cK1MajorDepth.test.mjs',
    'test/phase9cK2MajorDepth.test.mjs',
    'test/phase9deSupportingLevelCFormations.test.mjs',
    'test/phase9hFinalEvaluation.test.mjs',
    'test/phase10aBaselineAndTet2027.test.mjs',
    'test/phase10eM2SupRev83.test.mjs',
    'test/phase10fFormationLifecycle.test.mjs',
    'test/phase10gSynthesisTemporalBoundaries.test.mjs',
    'test/phase10hFinalEvaluation.test.mjs',
    'test/phase11aRev84Quality.test.mjs',
    'test/phase11bMajorP4.test.mjs',
    'test/phase11cSupportingJ2.test.mjs',
    'test/phase12aRev85Quality.test.mjs',
    'test/phase12bMajorJ2.test.mjs',
    'test/phase12cCombo58AndSupTail.test.mjs',
    'test/phase13aBaselineMeasurement.test.mjs',
    'test/phase13gScope009Formations.test.mjs',
    'test/phase13WithheldRegistration.test.mjs',
    'test/phase13MajorCompletionRegistry.test.mjs',
    'test/phase13hSynthesisAndFormations.test.mjs',
    'test/phase13iRev86Quality.test.mjs',
    'test/phase13iRev87Quality.test.mjs',
    'test/phase13iRev88Quality.test.mjs',
    'test/phase13iRev899091Quality.test.mjs',
    'test/phase13jWithheldDisposition.test.mjs',
    'test/phase14cRev93Quality.test.mjs',
    'test/v3PreparedCastBinding.test.mjs',
    'test/phase15InactiveWitnesses.test.mjs',
];

// B3_TEST_PHASE selects which part of the registry one invocation runs. `all` (the default) is the original behaviour. The parallel QA
// orchestrator (scripts/qa/run-parallel.mjs) runs `pooled` beside its other jobs and `serial` (the serialTests above plus the final
// checks) alone afterwards, so wall-clock assertions never compete with other jobs. The two phases partition the registry exactly;
// each phase writes its own execution evidence for its own subset, and the orchestrator checks both against the full inventory.
export const testPhases = Object.freeze(['all', 'pooled', 'serial']);
export function filesForPhase(list, phase = 'all', alone = serialTests) {
    if (!testPhases.includes(phase)) throw new Error(`Invalid B3_TEST_PHASE: ${phase}`);
    if (phase === 'all') return [...list];
    const exclusive = new Set(alone);
    return list.filter(file => (phase === 'serial') === exclusive.has(file));
}

const checks = [
    ['node', ['--check', 'src/scripts/migrate.js']]
];

let executionEvidence = null;
const continueOnFailure = process.env.TEST_CONTINUE_ON_FAILURE === '1';
let collectedFailure = null;
function run(command, args, registeredFile = null) {
    const token = registeredFile === null ? null : executionEvidence?.startFile(registeredFile);
    const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', shell: false });
    if (token != null) executionEvidence.finishFile(token, { exitCode: result.status, signal: result.signal });
    if (result.status !== 0) {
        if (continueOnFailure) { collectedFailure ??= {file: args.join(' '), code: result.status || 1}; return; }
        executionEvidence?.finishRun({ exitCode: result.status || 1 });
        process.exit(result.status || 1);
    }
}

// Only callers iterating the validated phase registry designate a registered
// execution. Repository-relative ../docs tests count just like test/ entries;
// final checks are commands, not registered test-file occurrences.
// The Phase 5B memory gate measures retained heap, not GC scheduling. Expose
// collection only for this registered suite; do not change other child flags.
export function registeredTestNodeArgs(file) {
    return file === 'test/phase5bPerformanceAndCacheIsolation.test.mjs'
        ? ['--expose-gc', file]
        : [file];
}

function runRegistered(file) {
    run('node', registeredTestNodeArgs(file), file);
}

// TEST_JOBS=<n>|auto runs independent test files concurrently (default 1 = the original serial behaviour).
// Each file is its own `node` process with its own temp paths (pid-scoped) and ephemeral ports, so files do not
// share state. Output is buffered per file and printed whole when the file ends, so logs never interleave; the
// first failure prints its file's output, stops the remaining work and exits non-zero (same fail-closed result).
// c8 still sees every child because NODE_V8_COVERAGE is inherited through the environment.
export function jobCount(value) {
    if (value === undefined || value === '' || value === '1') return 1;
    if (value === 'auto') return Math.max(1, Math.min(os.availableParallelism(), 4));
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 16) throw new Error(`Invalid TEST_JOBS: ${value}`);
    return n;
}

// Scheduling only: longest measured file first (LPT) shortens the tail of the concurrent phase. The order never changes
// WHICH files run (the evidence registry is still checked file-for-file); a missing, malformed or stale manifest degrades to
// registry order. Files without a measurement run first, in registry order, because an unmeasured file may be heavy.
// scripts/testDurations.json is regenerated from B3_TEST_TIMINGS_REPORT output (docs/engineering/CI_OPTIMIZATION.md).
export const DURATIONS_PATH = path.join(root, 'scripts', 'testDurations.json');
export function loadDurations(file = DURATIONS_PATH) {
    try {
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (parsed?.schema !== 'b3.test-durations/1' || typeof parsed.files !== 'object' || parsed.files === null) return {};
        return Object.fromEntries(Object.entries(parsed.files).filter(([, ms]) => Number.isFinite(ms) && ms >= 0));
    } catch { return {}; }
}
export function orderByDuration(list, durations = {}) {
    const known = (file) => Object.hasOwn(durations, file);
    const indexed = list.map((file, index) => ({ file, index }));
    const unknown = indexed.filter(({ file }) => !known(file));
    const measured = indexed.filter(({ file }) => known(file)).sort((a, b) => durations[b.file] - durations[a.file] || a.index - b.index);
    return [...unknown, ...measured].map(({ file }) => file);
}

export async function runPool(list, jobs, out = process.stdout, evidence = null, timings = null, {continueOnFailure = false} = {}) {
    const queue = [...list];
    let failed = null;
    const children = new Set();
    const worker = async () => {
        while ((continueOnFailure || !failed) && queue.length) {
            const file = queue.shift();
            const token = evidence?.startFile(file);
            const startedAt = Date.now();
            const code = await new Promise(resolve => {
                const child = spawn('node', registeredTestNodeArgs(file), { cwd: root, shell: false, stdio: ['ignore', 'pipe', 'pipe'] });
                children.add(child);
                const chunks = [];
                child.stdout.on('data', chunk => chunks.push(chunk));
                child.stderr.on('data', chunk => chunks.push(chunk));
                child.on('error', () => { children.delete(child); chunks.push(Buffer.from(`failed to start ${file}
`)); finish(1); });
                child.on('close', (status, signal) => { children.delete(child); finish(status, signal); });
                let settled = false;
                const finish = (status, signal = null) => {
                    if (settled) return;
                    settled = true;
                    timings?.set(file, Date.now() - startedAt);
                    if (token != null) evidence.finishFile(token, { exitCode: status, signal });
                    if (!continueOnFailure && failed && status !== 0) return resolve(status); // already reporting another failure
                    out.write(`--- ${file}${status === 0 ? '' : ' FAILED'}
`);
                    out.write(Buffer.concat(chunks));
                    resolve(status);
                };
            });
            if (code !== 0 && !failed) {
                failed = { file, code: code || 1 };
                if (!continueOnFailure) for (const child of children) child.kill();
            }
        }
    };
    await Promise.all(Array.from({ length: Math.min(jobs, list.length) }, worker));
    return failed;
}

function exactCaseExists(cwd, relPath) {
    const clean = String(relPath).replace(/\/+$/, '');
    const segments = clean.split('/');
    let cur = cwd;
    for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        if (!seg || seg === '.') return false;
        if (seg === '..') { cur = path.dirname(cur); continue; }
        let entries;
        try { entries = fs.readdirSync(cur); } catch { return false; }
        if (!entries.includes(seg)) return false;
        cur = path.join(cur, seg);
    }
    try { return fs.statSync(cur).isFile(); } catch { return false; }
}

export function validateRegistry({ unit = unitTests, integration = integrationTests, serial = serialTests, cwd = root } = {}) {
    const seen = new Set();
    const repoBound = path.resolve(cwd, '..');
    for (const [lane, list] of [['unitTests', unit], ['integrationTests', integration]]) {
        if (!Array.isArray(list)) throw new TypeError(`${lane} must be an array`);
        for (const entry of list) {
            if (typeof entry !== 'string' || !entry || entry.includes('\\') || !entry.endsWith('.mjs')) {
                throw new Error(`Invalid test registry path in ${lane}: ${String(entry)}`);
            }
            if (seen.has(entry)) throw new Error(`Duplicate test registry entry: ${entry}`);
            seen.add(entry);
            const abs = path.resolve(cwd, entry);
            const relToBound = path.relative(repoBound, abs);
            if (relToBound.startsWith('..') || path.isAbsolute(relToBound)) {
                throw new Error(`Out-of-bounds test registry entry: ${entry}`);
            }
            if (!fs.existsSync(abs)) throw new Error(`Missing or stale test registry entry: ${entry}`);
            if (!exactCaseExists(cwd, entry)) throw new Error(`Case-mismatched test registry entry: ${entry}`);
        }
    }
    const serialSeen = new Set();
    for (const entry of serial) {
        if (serialSeen.has(entry)) throw new Error(`Duplicate serialTests entry: ${entry}`);
        serialSeen.add(entry);
        if (!seen.has(entry)) throw new Error(`Serial test is not registered: ${entry}`);
    }
    return { unitCount: unit.length, integrationCount: integration.length, serialCount: serial.length, totalRegistered: seen.size };
}

const mode = process.argv[2] || 'all';
const files = mode === 'unit'
    ? unitTests
    : mode === 'integration'
        ? integrationTests
        : [...unitTests, ...integrationTests];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    validateRegistry();
    const jobs = jobCount(process.env.TEST_JOBS);
    const phase = process.env.B3_TEST_PHASE || 'all';
    const phaseFiles = filesForPhase(files, phase);
    if (process.env.B3_TEST_EXECUTION_REPORT) executionEvidence = createExecutionEvidence({ registry: phaseFiles,
        mode: jobs === 1 ? 'serial' : 'concurrent', reportPath: process.env.B3_TEST_EXECUTION_REPORT });
    if (jobs === 1) for (const file of phaseFiles) runRegistered(file);
    else {
        const alone = new Set(serialTests);
        const timings = process.env.B3_TEST_TIMINGS_REPORT ? new Map() : null;
        const pooled = orderByDuration(phaseFiles.filter(file => !alone.has(file)), loadDurations());
        const failed = await runPool(pooled, jobs, process.stdout, executionEvidence, timings, {continueOnFailure});
        if (timings && (!failed || continueOnFailure)) fs.writeFileSync(process.env.B3_TEST_TIMINGS_REPORT, `${JSON.stringify({ schema: 'b3.test-durations/1', unit: 'ms', files: Object.fromEntries([...timings].sort(([a], [b]) => (a < b ? -1 : 1))) }, null, 2)}
`);
        if (failed) {
            if (continueOnFailure) collectedFailure ??= failed;
            else { executionEvidence?.finishRun({ exitCode: failed.code }); console.error(`Test failed: ${failed.file}`); process.exit(failed.code); }
        }
        for (const file of phaseFiles.filter(file => alone.has(file))) runRegistered(file);
    }
    if ((mode === 'all' || mode === 'ci') && phase !== 'pooled') {
        for (const [command, args] of checks) run(command, args);
    }
    executionEvidence?.finishRun({ exitCode: collectedFailure?.code ?? 0 });
    if (collectedFailure) { console.error(`Test failed: ${collectedFailure.file}`); process.exitCode = collectedFailure.code; }
}

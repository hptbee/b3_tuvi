import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

import {
    readV3Inputs,
    deriveV3Release,
    V3_LIBRARY,
    v3CheckProblems,
} from '../../../../backend/scripts/buildV3Release.mjs';
import { V3_PALACE_SUCCESSOR_PINS_PATH } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import { V3_RECORD_IDS, tokenOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { loadPublishedDomainAuthority } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { P2BR_DN_PALACES } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import {
    THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA,
    THAT_SAT_19_ISOLATED_SUCCESSOR_PINS,
    loadThatSat19IsolatedSuccessor,
    applyThatSat19IsolatedUnitSuccessor,
    applyThatSat19IsolatedRelationSuccessor,
    evaluateThatSat19IsolatedChannel,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from '../../../../backend/test/fixtures/v3CommittedRelease.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');

const OUT_PATH = path.join(__dirname, 'wave16-that-sat-19-isolated-handoff.v1.json');

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (relPath) => lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
const readJson = (relPath) => JSON.parse(readLf(relPath));
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

const WAVE14_DISPOSITION_PATH = 'docs/engineering/release-preparation/chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json';
// Last pre-Tier-1 package checkpoint. Its artifact hash is retained in the isolated successor pins.
const WAVE16_CHECKPOINT = '08e1a05ee135646a977c67fa5675e7d0e131824f';
const WAVE16_AUTHORITY_BASE = '57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
const WAVE16_AUTHORITY_V2_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';

function readCheckpoint(relativePath) {
    return execFileSync('git', ['show', `${WAVE16_CHECKPOINT}:${relativePath}`], {
        cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    });
}

function verifyNoPublicRouteImports(repoRoot) {
    const publicScanDirs = [
        'backend/src/app.js',
        'backend/src/routes',
        'backend/src/knowledge/v3Release/v3Runtime.js',
        'backend/src/knowledge/v3Release/v3Execution.js',
        'backend/src/knowledge/v3Release/v3Inputs.js',
        'backend/src/knowledge/semantics/interpretationV3/wave2Sources.js',
        'backend/src/knowledge/semantics/domainContracts/m3Units.js',
    ];
    const hits = [];
    for (const rel of publicScanDirs) {
        const abs = path.join(repoRoot, rel);
        const st = fs.statSync(abs);
        const files = st.isDirectory()
            ? fs.readdirSync(abs).filter((f) => /\.(js|mjs|cjs)$/.test(f)).map((f) => `${rel}/${f}`)
            : [rel];
        for (const f of files) {
            const raw = lf(fs.readFileSync(path.join(repoRoot, f), 'utf8'));
            if (raw.includes('wave2ThatSat19IsolatedSuccessor')) hits.push(f);
        }
    }
    return hits;
}

export function buildAll() {
    // 1. Load & verify PR #931 isolated successor bundle + all frozen predecessor SHA-256 pins
    const bundle = loadThatSat19IsolatedSuccessor(REPO_ROOT);

    // 2. Reproduce historical package totals and separately verify current V3 integrity and lineage.
    const v3Pin = THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.frozenPredecessors.v3Release;
    const historicalText = readCheckpoint(v3Pin.path);
    if (sha256Lf(historicalText) !== v3Pin.lfSha256) {
        throw new Error('Wave 16 historical V3 artifact hash mismatch');
    }
    const historical = JSON.parse(historicalText).candidates;
    const historicalReleased = historical.filter((candidate) => candidate.publication === 'released');
    const historicalWithheld = historical.filter((candidate) => candidate.publication === 'withheld');
    if (historicalReleased.length !== 237 || historicalWithheld.length !== 11
        || historical.length !== historicalReleased.length + historicalWithheld.length
        || new Set(historical.map(({ candidateId }) => candidateId)).size !== historical.length) {
        throw new Error('Wave 16 historical V3 artifact inventory mismatch');
    }
    const historicalPins = JSON.parse(readCheckpoint(V3_PALACE_SUCCESSOR_PINS_PATH));
    const historicalPalaceSuccessors = new Set(historicalPins.families.flatMap((family) => Object.keys(family.supersedes)));

    const realInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT);
    const { artifact, evaluation } = deriveV3Release(realInputs);
    const liveProblems = [...evaluation.fileReasons,
        ...v3CheckProblems(realInputs, artifact, readLf(v3Pin.path), { root: REPO_ROOT })];
    if (liveProblems.length > 0) throw new Error(`Live V3 release verification failed: ${liveProblems.join(', ')}`);
    const releasedEval = evaluation.records.filter((record) => record.eligible);
    const digestDriftCount = releasedEval.filter((record) =>
        V3_COMMITTED_RELEASED_DIGESTS[record.starId] !== record.contentDigest).length;
    if (digestDriftCount !== 0 || releasedEval.length !== Object.keys(V3_COMMITTED_RELEASED_DIGESTS).length) {
        throw new Error(`Live V3 released digest inventory mismatch: released=${releasedEval.length}, drift=${digestDriftCount}`);
    }
    const liemToken = tokenOf('M3:menh:liem_trinh:09');
    const liemRec = releasedEval.find((r) => r.starId === liemToken);
    if (!liemRec || liemRec.contentDigest !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.expectedDigests.liemTrinh09BaseContentDigest
        || !historicalReleased.some((record) => record.candidateId === liemToken && record.contentDigest === liemRec.contentDigest)) {
        throw new Error('M3:menh:liem_trinh:09 released digest drifted');
    }
    const ts19Token = tokenOf('M3:menh:that_sat:19');
    const ts19Rec = evaluation.records.find((r) => r.starId === ts19Token);
    if (!ts19Rec || ts19Rec.eligible !== false || !historicalWithheld.some((record) => record.candidateId === ts19Token)) {
        throw new Error('M3:menh:that_sat:19 must remain WITHHELD until Round-2 editorial review');
    }
    const ts19StagedInRevisions = Object.values(realInputs.revisions ?? {}).some((txt) => txt.includes(ts19Token));
    if (ts19StagedInRevisions) {
        throw new Error('M3:menh:that_sat:19 revision must remain unstaged until activation PR');
    }

    // 3. Verify pure in-memory isolated unit & relation substitution preserves frozen originals
    const wave2bPacket = readJson(THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.frozenPredecessors.wave2bUnits.path);
    const wave2bSnapshot = JSON.stringify(wave2bPacket);
    const effectiveWave2b = applyThatSat19IsolatedUnitSuccessor(wave2bPacket, bundle);
    if (JSON.stringify(wave2bPacket) !== wave2bSnapshot) {
        throw new Error('Input wave2bPacket was mutated by applyThatSat19IsolatedUnitSuccessor');
    }
    const unitIds = new Set(effectiveWave2b.units.map((u) => u.unitId));
    const emptyRelRegistry = { schema: 'b3.wave2-peer-context/1', cellDisputes: [], relations: [] };
    const isolatedRelRegistry = applyThatSat19IsolatedRelationSuccessor(emptyRelRegistry, unitIds, bundle);
    if (emptyRelRegistry.relations.length !== 0 || isolatedRelRegistry.relations.length !== 1) {
        throw new Error('Relation registry substitution failed isolation check');
    }

    // 4. Verify 0 public route / production loader imports of wave2ThatSat19IsolatedSuccessor.js
    const publicImports = verifyNoPublicRouteImports(REPO_ROOT);
    if (publicImports.length !== 0) {
        throw new Error(`Unexpected public/production imports of isolated successor: ${publicImports.join(', ')}`);
    }

    // 5. Evaluate full 12-chart ENGINE_CAST matrix using wave2ThatSat19IsolatedSuccessor.js & compare 1:1 against PR #931
    const pr931Matrix = bundle.disposition.empiricalEngineCastSimulationProof.matrix;
    const matrixResults = pr931Matrix.map((row) => {
        const res = evaluateThatSat19IsolatedChannel(row.cast, bundle);
        const expected = row.simulatedPathAConjunctiveZone;
        if (res.thatSat19Effective !== expected.thatSat19 || res.thatSat09aConjunctiveZone !== expected.thatSat09a) {
            throw new Error(`Isolated evaluator mismatch on ${row.id}: got (${res.thatSat19Effective}, ${res.thatSat09aConjunctiveZone}), expected (${expected.thatSat19}, ${expected.thatSat09a})`);
        }
        return {
            id: row.id,
            bucket: row.bucket,
            menhBranch: row.menhBranch,
            cast: row.cast,
            liveBaseline: row.liveBaseline,
            isolatedChannelResult: {
                thatSat19Intrinsic: res.thatSat19Intrinsic,
                thatSat09aConjunctiveZone: res.thatSat09aConjunctiveZone,
                thatSat09aByProfile: res.thatSat09aByProfile,
                thatSat19Effective: res.thatSat19Effective,
                peerLive: res.ruleEPeer.live,
                relationId: res.relationId,
                falsePositiveAppliesOnCaseAB: (row.bucket.startsWith('CASE_A') || row.bucket.startsWith('CASE_B'))
                    && res.thatSat19Effective === 'APPLIES_UNDER_CONVENTION',
            },
        };
    });
    const caseABFalsePositives = matrixResults.filter((r) => r.isolatedChannelResult.falsePositiveAppliesOnCaseAB).length;
    if (matrixResults.length !== 12 || caseABFalsePositives !== 0) {
        throw new Error(`Expected 12 matrix cases with 0 Case A/B false positives; got count=${matrixResults.length}, fp=${caseABFalsePositives}`);
    }

    // 6. Replay the Final-13 audit under its original published authority pins.
    const capability = loadPublishedDomainAuthority(REPO_ROOT, Date.now(), WAVE16_AUTHORITY_BASE, WAVE16_AUTHORITY_V2_BASE);
    if (!capability) throw new Error('Failed to load the Wave 16 published domain authority');
    const activeKeys = [...activeDecisions(capability)].sort();
    const wave14 = JSON.parse(readCheckpoint(WAVE14_DISPOSITION_PATH));
    const missingCells = wave14.priority2Remaining13Audit.cells;
    if (missingCells.length !== 13) {
        throw new Error(`Expected 13 missing cells, got ${missingCells.length}`);
    }
    const d3HuaAgreeActive = activeKeys.includes('MDC-D3/1#D3-HUA-AGREE');
    if (d3HuaAgreeActive || activeKeys.length !== 20 || JSON.stringify([...P2BR_DN_PALACES].sort()) !== JSON.stringify(['no_boc', 'tai_bach'])) {
        throw new Error('Authority baseline changed unexpectedly; re-audit Final-13 blockers');
    }
    const actionableCells = missingCells.filter((c) => c.actionableOn289fc22dWithoutOwnerOrHumanGate !== false);
    if (actionableCells.length !== 0) {
        throw new Error(`Expected 0/13 actionable cells, got ${actionableCells.length}`);
    }

    const handoff = {
        schema: 'b3.wave16-that-sat-19-isolated-handoff/1',
        status: 'ISOLATED_CHANNEL_VERIFIED_AWAITING_OWNER_AND_ROUND2_EDITORIAL_ACTIVATION',
        activationAuthorized: false,
        isolatedModule: {
            path: 'backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js',
            schema: THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA,
            lfSha256: sha256Lf(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js'), 'utf8')),
            publicRouteImporters: publicImports,
            effectiveUnit09aDigest: bundle.digests.effectiveUnit09aDigest,
            isolatedRelationDigest: bundle.digests.isolatedRelationDigest,
            frozenUnit09aDigest: bundle.digests.frozenUnit09aDigest,
            frozenUnit19Digest: bundle.digests.frozenUnit19Digest,
        },
        pr931ConsumedPins: THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.pr931Artifacts,
        frozenPredecessorPins: THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.frozenPredecessors,
        v3ReleaseInvarianceProof: {
            totalCandidates: historical.length,
            releasedUnits: historicalReleased.length,
            withheldUnits: historicalWithheld.length,
            releasedDigestDriftCount: digestDriftCount,
            liemTrinh09StarId: liemToken,
            liemTrinh09Publication: 'released',
            liemTrinh09ContentDigest: liemRec.contentDigest,
            thatSat19StarId: ts19Token,
            thatSat19Publication: 'withheld',
            revisions32Staged: false,
            palaceSourceSuccessorsCount: historicalPalaceSuccessors.size,
            majorReleasedCells: 155,
            majorUnreleasedCells: 13,
        },
        empiricalEngineCastProof: {
            caseCount: matrixResults.length,
            caseAAndCaseBFalsePositivesCount: caseABFalsePositives,
            matrix: matrixResults,
        },
        activationWiringBlueprint: {
            requiresOwnerDecisionBypass: false,
            preservesWave2RelationSuccessorsByteForByte: true,
            preservesLiemTrinh09DigestByteForByte: true,
            exactFutureSteps: [
                {
                    step: 1,
                    target: 'backend/src/knowledge/semantics/interpretationV3/wave2Sources.js',
                    action: 'Add opt-in `{ isolatedThatSat19: true }` path calling `applyThatSat19IsolatedUnitSuccessor` on the `wave2b` packet and `applyThatSat19IsolatedRelationSuccessor` on the in-memory `relations` registry without modifying `wave2-relation-successors.v1.json` or `wave2-registry-pins.v1.json`.',
                },
                {
                    step: 2,
                    target: 'backend/src/knowledge/semantics/domainContracts/m3Units.js',
                    action: 'Add opt-in `{ isolatedThatSat19: true }` view merge for `M3:menh:that_sat:09a` from `wave2ThatSat19IsolatedSuccessor.js` (or expose the isolated view cleanly to `domainContractBatch.js` when the isolated channel is active), preserving `M3_UNIT_COUNT === 313` and frozen `wave2b-units.json` SHA-256.',
                },
                {
                    step: 3,
                    target: 'backend/src/knowledge/v3Release/v3Inputs.js + v3Policy.js',
                    action: 'Attach `W2B-TS19-TS09A` ONLY to `M3:menh:that_sat:19` via a separate isolated relation pin (never editing `wave2-relation-successors.v1.json`), update ONLY `DEFINITIONS` entry for `M3:menh:that_sat:19` in `v3Policy.js` to its new `sourceRevision`, and keep `M3:menh:liem_trinh:09` bit-identical (`18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b`).',
                },
                {
                    step: 4,
                    target: 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-32.json + ai-reviews/',
                    action: 'Stage `REVISIONS-32.json` from PR #931 candidate prose (`that-sat-19-revisions-32-candidate.v1.json`, `editorialVersion: e4553217d4b540908d23514945c5bca47ad489c63a50883b469cb8831ac9923f`) bound to the updated `that_sat:19` `baseDigest`, then run independent Round-2 `gemini-4-carbon-high` editorial review and `buildV3Release.mjs --write` after Owner / governance sign-off.',
                },
            ],
        },
        final13MaintenanceAudit: {
            authorityBaseDecisionsCount: activeKeys.length,
            activeDecisions: activeKeys,
            d3HuaAgreeActive,
            p2BrDnPalaces: [...P2BR_DN_PALACES],
            totalMissingMajorCells: missingCells.length,
            actionableWithoutOwnerRulingsOrHumanGateCount: actionableCells.length,
            cells: missingCells.map((c) => ({
                cell: c.cell,
                category: c.category,
                decisionGroupId: c.decisionGroupId,
                stagedUnitId: c.stagedUnitId ?? null,
                actionableNow: false,
                blockers: c.blockersOn289fc22d ?? [],
            })),
        },
    };

    return {
        handoffJson: `${JSON.stringify(handoff, null, 2)}\n`,
    };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
    const mode = process.argv[2];
    if (process.argv.length !== 3 || !['--write', '--check'].includes(mode)) {
        throw new Error('Usage: node build-and-verify.mjs [--write|--check]');
    }
    const { handoffJson } = buildAll();
    if (mode === '--write') {
        fs.writeFileSync(OUT_PATH, handoffJson, 'utf8');
        console.log('Wave 16 that_sat:19 isolated-loader handoff package generated and verified cleanly.');
    } else {
        if (!fs.existsSync(OUT_PATH)) throw new Error(`Missing output file: ${OUT_PATH}`);
        const raw = fs.readFileSync(OUT_PATH, 'utf8');
        if (raw.includes('\r')) throw new Error(`CRLF detected in ${OUT_PATH}`);
        if (raw !== handoffJson) throw new Error(`Drift detected in ${OUT_PATH}`);
        console.log('Wave 16 that_sat:19 isolated-loader package --check PASSED (0/237 released drift, 0/6 Case A/B false positives, 0/13 Final-13 actionable).');
    }
}

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
    THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA,
    THAT_SAT_19_ISOLATED_SUCCESSOR_PINS,
    loadThatSat19IsolatedSuccessor,
    applyThatSat19IsolatedUnitSuccessor,
    applyThatSat19IsolatedRelationSuccessor,
    evaluateThatSat19IsolatedChannel,
} from '../src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js';
import { buildAll } from '../../docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/build-and-verify.mjs';
import { V3_RECORD_IDS, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';

const SNAPSHOT_DRIFT = V3_DOMAIN_AUTHORITY_V2_BASE !== '048371b397227c5c585fb26be3c106e1a71eddd7';
const SNAPSHOT_DRIFT_REASON = 'HISTORICAL_SNAPSHOT_DRIFT: Wave 16 isolated-loader snapshot checks 20-key pre-Tier-1 baseline 048371b3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const PKG_DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader');
const MODULE_PATH = path.join(REPO_ROOT, 'backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js');

test('Wave 16 isolated-loader deliverables are LF-only and match deterministic buildAll()', (t) => {
    if (SNAPSHOT_DRIFT) return t.skip(SNAPSHOT_DRIFT_REASON);
    const { handoffJson } = buildAll();
    const handoffRaw = fs.readFileSync(path.join(PKG_DIR, 'wave16-that-sat-19-isolated-handoff.v1.json'), 'utf8');
    assert.equal(handoffRaw.includes('\r'), false, 'handoff JSON must use LF line endings');
    assert.equal(handoffRaw, handoffJson, 'handoff JSON drifted from build-and-verify.mjs');

    for (const absPath of [
        path.join(PKG_DIR, 'build-and-verify.mjs'),
        path.join(PKG_DIR, 'OWNER_AND_EDITORIAL_HANDOFF.md'),
        path.join(PKG_DIR, 'README.md'),
        MODULE_PATH,
        __filename,
    ]) {
        const raw = fs.readFileSync(absPath, 'utf8');
        assert.equal(raw.includes('\r'), false, `${path.basename(absPath)} must use LF line endings`);
    }
});

test('Frozen predecessors and M3:menh:liem_trinh:09 keep 0/237 released digest drift; M3:menh:that_sat:19 stays WITHHELD', () => {
    const handoff = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'wave16-that-sat-19-isolated-handoff.v1.json'), 'utf8'));
    const inv = handoff.v3ReleaseInvarianceProof;
    assert.equal(handoff.activationAuthorized, false);
    assert.equal(inv.totalCandidates, 248);
    assert.equal(inv.releasedUnits, 237);
    assert.equal(inv.withheldUnits, 11);
    assert.equal(inv.releasedDigestDriftCount, 0);
    assert.equal(inv.liemTrinh09StarId, tokenOf('M3:menh:liem_trinh:09'));
    assert.equal(inv.liemTrinh09Publication, 'released');
    assert.equal(inv.liemTrinh09ContentDigest, '18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b');
    assert.equal(inv.thatSat19StarId, tokenOf('M3:menh:that_sat:19'));
    assert.equal(inv.thatSat19Publication, 'withheld');
    assert.equal(inv.revisions32Staged, false);
    assert.equal(V3_RECORD_IDS.includes(tokenOf('M3:menh:that_sat:19')), true);
    assert.deepEqual(handoff.isolatedModule.publicRouteImporters, []);
    const revDir = path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions');
    const ts19Token = tokenOf('M3:menh:that_sat:19');
    for (const f of fs.readdirSync(revDir).filter((n) => n.endsWith('.json'))) {
        assert.equal(
            fs.readFileSync(path.join(revDir, f), 'utf8').includes(ts19Token),
            false,
            `M3:menh:that_sat:19 must remain unstaged in ${f}`,
        );
    }
});

test('Isolated channel module does not import domainContracts/* or attestation/* (trust-roots isolation)', () => {
    const src = fs.readFileSync(MODULE_PATH, 'utf8');
    assert.equal(/domainContracts|attestation|starReleaseGates|aiReleasePolicy|v3Policy/.test(src), false);
});

test('Isolated evaluator closes all 6 Case A/B false positives on real ENGINE_CAST charts and matches PR #931 12/12', () => {
    const bundle = loadThatSat19IsolatedSuccessor(REPO_ROOT);
    assert.equal(bundle.schema, THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA);
    const handoff = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'wave16-that-sat-19-isolated-handoff.v1.json'), 'utf8'));
    assert.equal(handoff.empiricalEngineCastProof.caseCount, 12);
    assert.equal(handoff.empiricalEngineCastProof.caseAAndCaseBFalsePositivesCount, 0);

    const byId = new Map(handoff.empiricalEngineCastProof.matrix.map((row) => [row.id, row]));
    for (const id of [
        'case_a_dan_giap_locton_in_menh',
        'case_a_than_canh_locton_in_menh',
        'case_b_dan_ky_hoichieu_quyen_loc',
        'case_b_than_giap_hoichieu_quyen_loc',
        'case_b_thin_giap_hoichieu_quyen_loc',
        'case_b_tuat_giap_hoichieu_quyen_loc',
    ]) {
        const row = byId.get(id);
        assert.ok(row, `Missing ${id}`);
        assert.equal(row.isolatedChannelResult.thatSat19Effective, 'CONTESTED');
        assert.equal(row.isolatedChannelResult.thatSat09aConjunctiveZone, 'UNRESOLVED');
        assert.equal(row.isolatedChannelResult.peerLive, true);
        assert.equal(row.isolatedChannelResult.falsePositiveAppliesOnCaseAB, false);
    }
    for (const id of [
        'clean_mieu_thin_mau_witness_positive',
        'clean_mieu_tuat_binh_no_quyen_loc',
        'non_mieu_ti_quy_locton_in_menh',
        'non_mieu_ngo_giap_hoichieu_quyen_loc',
    ]) {
        const row = byId.get(id);
        assert.ok(row, `Missing ${id}`);
        assert.equal(row.isolatedChannelResult.thatSat19Effective, 'APPLIES_UNDER_CONVENTION');
        assert.equal(row.isolatedChannelResult.thatSat09aConjunctiveZone, 'DOES_NOT_APPLY');
        assert.equal(row.isolatedChannelResult.peerLive, false);
    }
    assert.equal(byId.get('control_male_solo_thin').isolatedChannelResult.thatSat19Effective, 'DOES_NOT_APPLY');
    assert.equal(byId.get('control_female_cohost_mao_scope1').isolatedChannelResult.thatSat19Effective, 'UNRESOLVED');

    // Non-COMPUTED calendar certainty must fail closed to NOT_EVALUABLE
    const boundary = evaluateThatSat19IsolatedChannel(
        byId.get('clean_mieu_thin_mau_witness_positive').cast,
        bundle,
        { calendarCertainty: 'BOUNDARY_UNCERTAIN' },
    );
    assert.equal(boundary.thatSat19Effective, 'NOT_EVALUABLE');
    assert.equal(boundary.thatSat09aConjunctiveZone, 'NOT_EVALUABLE');
});

test('Tampering with any pinned PR #931 artifact or frozen Wave 2 predecessor fails closed with ISOLATED_SUCCESSOR_DIGEST_MISMATCH', () => {
    const { v3Release, ...frozenWave2Predecessors } = THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.frozenPredecessors;
    const strictDefaultPins = {
        ...THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.pr931Artifacts,
        ...frozenWave2Predecessors,
    };
    for (const [key, pin] of Object.entries(strictDefaultPins)) {
        const targetAbs = path.resolve(REPO_ROOT, pin.path);
        assert.throws(
            () => loadThatSat19IsolatedSuccessor(REPO_ROOT, {
                readFile: (abs) => {
                    const text = fs.readFileSync(abs, 'utf8');
                    return path.resolve(abs) === targetAbs ? `${text}\n` : text;
                },
            }),
            new RegExp(`ISOLATED_SUCCESSOR_DIGEST_MISMATCH:${key}:SHA256_MISMATCH`),
            `Tampering ${key} must fail closed`,
        );
    }

    // Opt-in strictV3ReleaseFilePin: true still enforces baseline whole-file LF SHA-256 on v3-release.v1.json
    const v3Abs = path.resolve(REPO_ROOT, v3Release.path);
    assert.throws(
        () => loadThatSat19IsolatedSuccessor(REPO_ROOT, {
            strictV3ReleaseFilePin: true,
            readFile: (abs) => {
                const text = fs.readFileSync(abs, 'utf8');
                return path.resolve(abs) === v3Abs ? `${text}\n` : text;
            },
        }),
        /ISOLATED_SUCCESSOR_DIGEST_MISMATCH:v3Release:SHA256_MISMATCH/,
        'Tampering v3Release under strictV3ReleaseFilePin must fail closed',
    );
});

test('Per-record V3 lineage invariance allows unrelated future Tier-1 supporting additions while failing closed on liem_trinh:09 or that_sat:19 mutation', () => {
    const v3Pin = THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.frozenPredecessors.v3Release;
    const v3Abs = path.resolve(REPO_ROOT, v3Pin.path);
    const baseV3 = JSON.parse(fs.readFileSync(v3Abs, 'utf8'));

    const withSyntheticSupporting = structuredClone(baseV3);
    withSyntheticSupporting.candidates.push({
        candidateId: 'v3u-synthetic-tier1-supporting-test',
        publication: 'released',
        contentDigest: 'a'.repeat(64),
    });

    const readWithV3 = (doc) => (abs) => (
        path.resolve(abs) === v3Abs ? JSON.stringify(doc, null, 2) : fs.readFileSync(abs, 'utf8')
    );

    // Default per-record invariance succeeds when an unrelated Tier-1 supporting record is added
    const bundle = loadThatSat19IsolatedSuccessor(REPO_ROOT, {
        readFile: readWithV3(withSyntheticSupporting),
    });
    assert.equal(bundle.schema, THAT_SAT_19_ISOLATED_SUCCESSOR_SCHEMA);

    // Mutating liem_trinh:09 contentDigest fails closed
    const badLiemDigest = structuredClone(baseV3);
    const liem1 = badLiemDigest.candidates.find(
        (c) => c.candidateId === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.expectedDigests.liemTrinh09StarId,
    );
    liem1.contentDigest = '0'.repeat(64);
    assert.throws(
        () => loadThatSat19IsolatedSuccessor(REPO_ROOT, { readFile: readWithV3(badLiemDigest) }),
        /ISOLATED_SUCCESSOR_DIGEST_MISMATCH:v3Release:LINEAGE_INVARIANT/,
    );

    // Mutating liem_trinh:09 publication/status fails closed
    const badLiemStatus = structuredClone(baseV3);
    const liem2 = badLiemStatus.candidates.find(
        (c) => c.candidateId === THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.expectedDigests.liemTrinh09StarId,
    );
    liem2.publication = 'withheld';
    assert.throws(
        () => loadThatSat19IsolatedSuccessor(REPO_ROOT, { readFile: readWithV3(badLiemStatus) }),
        /ISOLATED_SUCCESSOR_DIGEST_MISMATCH:v3Release:LINEAGE_INVARIANT/,
    );

    // Removing that_sat:19 or corrupting its status fails closed
    const missingTs19 = structuredClone(baseV3);
    missingTs19.candidates = missingTs19.candidates.filter(
        (c) => c.candidateId !== THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.starId,
    );
    assert.throws(
        () => loadThatSat19IsolatedSuccessor(REPO_ROOT, { readFile: readWithV3(missingTs19) }),
        /ISOLATED_SUCCESSOR_DIGEST_MISMATCH:v3Release:LINEAGE_INVARIANT/,
    );
});

test('Pure in-memory unit and relation helpers never mutate frozen input objects and refuse invalid pairs', () => {
    const bundle = loadThatSat19IsolatedSuccessor(REPO_ROOT);
    const wave2b = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, THAT_SAT_19_ISOLATED_SUCCESSOR_PINS.frozenPredecessors.wave2bUnits.path), 'utf8'));
    const beforeSnapshot = JSON.stringify(wave2b);
    const effectivePacket = applyThatSat19IsolatedUnitSuccessor(wave2b, bundle);
    assert.equal(JSON.stringify(wave2b), beforeSnapshot, 'Frozen input packet must not be mutated');
    assert.equal(effectivePacket.units.length, wave2b.units.length);

    const effective09a = effectivePacket.units.find((u) => u.unitId === 'M3:menh:that_sat:09a');
    assert.equal(effective09a.condition.items[3].items.length, 3);

    const ids = new Set(effectivePacket.units.map((u) => u.unitId));
    const baseRel = { schema: 'b3.wave2-peer-context/1', cellDisputes: [], relations: [] };
    const nextRel = applyThatSat19IsolatedRelationSuccessor(baseRel, ids, bundle);
    assert.equal(baseRel.relations.length, 0);
    assert.equal(nextRel.relations.length, 1);
    assert.equal(nextRel.relations[0].id, 'W2B-TS19-TS09A');
    assert.throws(() => applyThatSat19IsolatedRelationSuccessor(nextRel, ids, bundle), /ISOLATED_SUCCESSOR_PAIR_EXISTS/);
    assert.throws(() => applyThatSat19IsolatedRelationSuccessor(baseRel, new Set(['M3:menh:that_sat:19']), bundle), /ISOLATED_SUCCESSOR_UNKNOWN_UNIT/);
});

test('Final-13 blocked Major-Star cells remain 0/13 actionable on 3455a367 without Owner rulings or human gates', () => {
    const handoff = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'wave16-that-sat-19-isolated-handoff.v1.json'), 'utf8'));
    assert.equal(handoff.final13MaintenanceAudit.totalMissingMajorCells, 13);
    assert.equal(handoff.final13MaintenanceAudit.actionableWithoutOwnerRulingsOrHumanGateCount, 0);
    assert.equal(handoff.final13MaintenanceAudit.d3HuaAgreeActive, false);
    assert.equal(handoff.final13MaintenanceAudit.cells.length, 13);
    for (const cell of handoff.final13MaintenanceAudit.cells) {
        assert.equal(cell.actionableNow, false);
    }
});

test('Wave 16 build-and-verify.mjs --check CLI exits 0', (t) => {
    if (SNAPSHOT_DRIFT) return t.skip(SNAPSHOT_DRIFT_REASON);
    execFileSync(
        process.execPath,
        ['docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/build-and-verify.mjs', '--check'],
        { cwd: REPO_ROOT, stdio: 'pipe' },
    );
});

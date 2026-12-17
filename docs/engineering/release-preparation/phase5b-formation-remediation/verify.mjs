import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRUSTED_FORMATION_DEFINITIONS } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7 } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogW1.js';
import {
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_W1_EXT_33,
    evaluateW1ExtFormation,
} from '../../../../backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { FORMATION_READINESS_ROSTER } from '../../../../backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import { CONTRACTS, DK } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import {
    SCOPE006_DECISION_KEYS,
    SCOPE006_KEY_ALLOWLISTS,
    definitionDigestV1,
} from '../../../../backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const PACKET_PATH = path.join(ROOT, 'docs/engineering/release-preparation/phase5b-formation-remediation/phase5b-formation-remediation.v1.json');

function canonicalCatalogDigest(def) {
    const { definitionDigestV1: _omit, ...core } = def;
    return definitionDigestV1(core);
}

export function verifyPhase5bRemediationPacket() {
    const raw = fs.readFileSync(PACKET_PATH, 'utf8');
    assert.equal(raw.includes('\r'), false, 'packet must be LF-only');
    const pkt = JSON.parse(raw);

    assert.equal(pkt.schema, 'b3.phase5b-formation-remediation/1');
    assert.equal(pkt.ownerAuthorized, false);
    assert.equal(pkt.releaseAuthorized, false);
    assert.equal(pkt.runtimeActivated, false);
    assert.equal(pkt.claimedReleasedDelta, 0);

    // Check immutable Phase 5A proposal SHA-256 unchanged
    const propRaw = fs.readFileSync(path.join(ROOT, pkt.phase5aImmutableReference.scope006ProposalPath), 'utf8').replaceAll('\r\n', '\n');
    const propSha = crypto.createHash('sha256').update(propRaw, 'utf8').digest('hex');
    assert.equal(propSha, pkt.phase5aImmutableReference.scope006ProposalSha256);

    // Check INERT MDC-SCOPE006-FORM/2 contract and 8 keys
    const contract = CONTRACTS.find((c) => c.id === 'MDC-SCOPE006-FORM/2');
    assert.ok(contract, 'MDC-SCOPE006-FORM/2 registered');
    assert.deepEqual(pkt.inertContractRegistration.decisionKeys, SCOPE006_DECISION_KEYS);
    assert.equal(SCOPE006_DECISION_KEYS.length, 8);
    assert.equal(pkt.inertContractRegistration.pinnedInAdoptionV2, false);
    const pinsV2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'), 'utf8'));
    assert.equal(JSON.stringify(pinsV2).includes('SCOPE006'), false);
    // Preserve immutable historical v1 contract files
    const hist = pkt.immutableHistoricalV1ContractReference;
    const histSpecSha = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, hist.specPath), 'utf8').replaceAll('\r\n', '\n'), 'utf8').digest('hex');
    const histDocSha = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, hist.docPath), 'utf8').replaceAll('\r\n', '\n'), 'utf8').digest('hex');
    assert.equal(histSpecSha, hist.specLfSha256);
    assert.equal(histDocSha, hist.docLfSha256);

    // Check all catalog digests against remediated definitions & allowlists
    const defs = new Map();
    for (const d of [
        ...TRUSTED_FORMATION_DEFINITIONS,
        ...FORMATION_DEFINITIONS_W1_PURE_7,
        ...FORMATION_DEFINITIONS_W1_EXT_33,
        ...FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    ]) {
        defs.set(d.definitionId, d);
    }

    for (const entry of pkt.remediatedDefinitions) {
        const def = defs.get(entry.definitionId);
        assert.ok(def, `Missing definition ${entry.definitionId}`);
        assert.equal(canonicalCatalogDigest(def), entry.phase5bDigestV1, `Digest mismatch for ${entry.definitionId}`);
        if (entry.definitionId === 'W3-DISP-22-DINGGUI_08') {
            assert.equal(Object.hasOwn(SCOPE006_KEY_ALLOWLISTS[DK.S6_D2P3_EXT], entry.definitionId), false);
            assert.equal(Object.hasOwn(SCOPE006_KEY_ALLOWLISTS[DK.S6_EXT07_OFFSET], entry.definitionId), false);
        }
    }

    // Check dingfu-03 v2 readiness packet is placeholder-free
    const df3 = pkt.dingfu03V2ReadinessPacket;
    assert.equal(df3.v2ServedUnderDecisions.includes('SCOPE-006#BARE-LOC-LOC-TON'), false);
    assert.ok(df3.v2ServedUnderDecisions.includes(DK.S6_D2P3_EXT));
    assert.equal(df3.ownerAuthorized, false);
    assert.equal(df3.releaseAuthorized, false);
    const rosterDf3 = FORMATION_READINESS_ROSTER.find((r) => r.formationId === 'dingfu-03');
    assert.deepEqual(rosterDf3.scope005BlockingHolds, df3.readinessRosterBlockingHolds);
    assert.deepEqual(rosterDf3.blockingContracts, df3.readinessRosterBlockingContracts);

    // Verify real ENGINE_CAST witnesses for Ming W1 combo_57 / combo_58 and dinggui-08 directions
    const opts = { d3AllTuHoaUnanimousActive: true, d3TuHoaActive: true, ext01ThanActive: true };
    const c57Pos = castLocalChart(pkt.verifiedEngineCastWitnesses['W3-W1-COMBO_57'][0].birthInput).normalizedChart;
    const c57Near = castLocalChart(pkt.verifiedEngineCastWitnesses['W3-W1-COMBO_57'][1].birthInput).normalizedChart;
    assert.equal(evaluateW1ExtFormation('W3-W1-COMBO_57', c57Pos, opts).status, 'APPLIES');
    assert.equal(evaluateW1ExtFormation('W3-W1-COMBO_57', c57Near, opts).status, 'DOES_NOT_APPLY');

    const c58Exc = castLocalChart(pkt.verifiedEngineCastWitnesses['W3-W1-COMBO_58'][0].birthInput).normalizedChart;
    const c58Neg = castLocalChart(pkt.verifiedEngineCastWitnesses['W3-W1-COMBO_58'][1].birthInput).normalizedChart;
    assert.equal(evaluateW1ExtFormation('W3-W1-COMBO_58', c58Exc, opts).status, 'UNRESOLVED');
    assert.equal(evaluateW1ExtFormation('W3-W1-COMBO_58', c58Neg, opts).status, 'DOES_NOT_APPLY');

    const dgPlus = castLocalChart(pkt.verifiedEngineCastWitnesses['W3-DISP-22-DINGGUI_08'][0].birthInput).normalizedChart;
    const dgMinus = castLocalChart(pkt.verifiedEngineCastWitnesses['W3-DISP-22-DINGGUI_08'][1].birthInput).normalizedChart;
    const rPlus = evaluateW1ExtFormation('W3-DISP-22-DINGGUI_08', dgPlus, opts);
    const rMinus = evaluateW1ExtFormation('W3-DISP-22-DINGGUI_08', dgMinus, opts);
    assert.equal(rPlus.profileResults.W1_QUANSHU_MA_AN_MENH_PLUS1.status, 'APPLIES');
    assert.equal(rPlus.profileResults.W1_QUANSHU_MA_AN_MENH_MINUS1.status, 'DOES_NOT_APPLY');
    assert.equal(rPlus.status, 'UNRESOLVED');
    assert.equal(rMinus.profileResults.W1_QUANSHU_MA_AN_MENH_MINUS1.status, 'APPLIES');
    assert.equal(rMinus.profileResults.W1_QUANSHU_MA_AN_MENH_PLUS1.status, 'DOES_NOT_APPLY');
    assert.equal(rMinus.status, 'UNRESOLVED');

    return { ok: true, remediatedCount: pkt.remediatedDefinitions.length };
}

if (process.argv.includes('--check')) {
    const res = verifyPhase5bRemediationPacket();
    console.log(JSON.stringify(res));
}

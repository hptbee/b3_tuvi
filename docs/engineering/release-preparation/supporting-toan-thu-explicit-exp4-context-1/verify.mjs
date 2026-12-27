import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  EXP4_COHORT_PATH,
  EXP4_UNITS_PATH,
  EXP4_PINS_PATH,
  EXP4_PACKET_PATH,
  EXP4_UNIT_IDS,
  EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS,
  deriveExp4PreparedRecords,
  findExp4TrineDisclosureOffenders,
  verifyExp4ExplicitOverDerivedPrecedence
} from '../../../../backend/src/knowledge/semantics/interpretationV3/supportingExp4Prepared.js';
import { loadDomainContractAuthority } from '../../../../backend/src/knowledge/semantics/domainContracts/loadAuthority.js';
import { evaluateV3BatchUnderDomainContracts } from '../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { loadDomainContractAuthorityV2 } from '../../../../backend/src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { combineDomainAuthority } from '../../../../backend/src/knowledge/semantics/domainContracts/authorityCombined.js';
import { makeTrustedBase } from '../../../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../../../scripts/trust/authority-v2-adapter.mjs';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { convertB3 } from '../../../../backend/src/calendar/b3Calendar.js';
import { DEFAULT_SCHOOL } from '../../../../backend/src/engine/schoolProfile.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { calculationIdentityFromProducer } from '../../../../backend/src/engine/calculationIdentity.js';
import {
  isLegitimatelyPromotedLedgerEntry,
  isLegitimatelyRevisedFromHistoricalDigest,
  verifyLiveV3ReleaseIntegrity
} from '../../../../scripts/qa/liveReleaseInvariants.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const LOCAL_PATH_LEAK_RE = /(?:[A-Za-z]:\\|\/Users\/|\/home\/)/;

// Hardcoded immutable baseline pins (independent of packet self-declaration; ADVISORY-3).
const EXPECTED_V1_BASE = '57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
const EXPECTED_V2_BASE = 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759';
const EXPECTED_EXP23_PINS = Object.freeze({
  sourceEvidenceSha256: '758cbe28b43270191d0d040b5487719b54e64c94a75a97918543f07292cb8799',
  authoredSha256: 'a6c121bb832e7063cd4a62cd22a60b2b00e02a3a95a2e643a7c00667d211d57e',
  registryPinsSha256: '0720ad5b8768511c262c8c011f89f5841c1fc55027cf4594f4b69142b87cd45d',
  unitsSha256: '3da67ef4ae0dc390effcab7f3c2d97e286ee5035f9444cc7772aa90661fbacda'
});
const EXPECTED_LIVE_PINS = Object.freeze({
  v3ReleasePath: 'backend/src/knowledge/v3Release/v3-release.v1.json',
  v3ReleaseSha256: 'b4faf5b7a1526a962e28d309c5f506c9c5562db6760fa92a892e602ca77a6b90',
  aiReleaseLedgerPath: 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json',
  aiReleaseLedgerSha256: 'f6902ec0b3c2d029bf9e17429b12e7f04882e6cc25c8ce8839f202dd56ac0b43'
});

const lfSha = (relPath) => {
  const abs = path.join(REPO_ROOT, relPath);
  const raw = fs.readFileSync(abs);
  if (raw.includes(0x0d)) throw new Error(`EXP4_VERIFY_CRLF:${relPath}`);
  if (raw.at(-1) !== 0x0a) throw new Error(`EXP4_VERIFY_NO_TRAILING_LF:${relPath}`);
  const text = raw.toString('utf8');
  if (LOCAL_PATH_LEAK_RE.test(text)) throw new Error(`EXP4_VERIFY_LOCAL_PATH_LEAK:${relPath}`);
  return { text, sha256: createHash('sha256').update(text, 'utf8').digest('hex') };
};

const assert = (cond, msg) => {
  if (!cond) throw new Error(`EXP4_VERIFY_FAIL: ${msg}`);
};

export function runExp4Verification() {
  const packetFile = lfSha(EXP4_PACKET_PATH);
  const evidenceFile = lfSha('docs/engineering/release-preparation/supporting-toan-thu-explicit-exp4-context-1/SOURCE_EVIDENCE.md');
  lfSha(EXP4_COHORT_PATH);
  lfSha(EXP4_UNITS_PATH);
  lfSha(EXP4_PINS_PATH);
  lfSha('backend/src/knowledge/semantics/interpretationV3/supportingExp4Prepared.js');

  const packet = JSON.parse(packetFile.text);
  assert(packet.schema === 'b3.exp4-editorial-review-packet/1', 'packet schema');
  assert(packet.status === 'INERT' && packet.publication === 'WITHHELD', 'must stay INERT/WITHHELD');
  assert(packet.claimedReleasedDelta === 0 && packet.ownerAuthorized === false && packet.releaseAuthorized === false, '0-delta guard');
  assert(packet.readyForCarbonEditorialReview === true, 'readyForCarbonEditorialReview');

  // 1. Frozen EXP23 immutability + live v3-release immutability + authority baseline checks (independent constants)
  assert(packet.authorityBaseline?.v1Base === EXPECTED_V1_BASE, 'packet v1Base matches EXPECTED_V1_BASE');
  assert(packet.authorityBaseline?.v2Base === EXPECTED_V2_BASE, 'packet v2Base matches EXPECTED_V2_BASE');
  const exp23Pins = packet.provenancePins.frozenExp23Pins;
  assert(JSON.stringify(exp23Pins) === JSON.stringify(EXPECTED_EXP23_PINS), 'packet frozenExp23Pins match hardcoded pins');
  assert(lfSha('docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/SOURCE_EVIDENCE.md').sha256 === EXPECTED_EXP23_PINS.sourceEvidenceSha256, 'EXP23 SOURCE_EVIDENCE immutable');
  assert(lfSha('docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/explicit-exp23.authored.json').sha256 === EXPECTED_EXP23_PINS.authoredSha256, 'EXP23 authored immutable');
  assert(lfSha('backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-explicit-exp23-context-registry-pins.v1.json').sha256 === EXPECTED_EXP23_PINS.registryPinsSha256, 'EXP23 registry pins immutable');
  assert(lfSha('docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp23/explicit-exp23-units.json').sha256 === EXPECTED_EXP23_PINS.unitsSha256, 'EXP23 units immutable');

  const livePins = packet.provenancePins.immutableLiveReleasePins;
  assert(JSON.stringify(livePins) === JSON.stringify(EXPECTED_LIVE_PINS), 'packet immutableLiveReleasePins match hardcoded pins');
  const v3Rel = lfSha(EXPECTED_LIVE_PINS.v3ReleasePath);
  const ledger = lfSha(EXPECTED_LIVE_PINS.aiReleaseLedgerPath);
  const integrity = verifyLiveV3ReleaseIntegrity({
    root: REPO_ROOT,
    v3Text: v3Rel.text,
    ledText: ledger.text,
    baselineMetrics: { v3TotalRegistered: 1255, v3Released: 1236, v3Withheld: 19 },
    isDefaultLiveRead: true
  });
  const v3RelJson = integrity.v3;
  const ledgerJson = integrity.led;
  assert(v3RelJson.candidates.length >= 1255, 'live v3-release.v1.json has >= 1255 registered records');
  assert(integrity.released.length >= 1236, 'live v3-release.v1.json has >= 1236 released records');
  for (const cand of packet.candidates) {
    const token = cand.recordId.split('.').at(-1);
    const liveCand = v3RelJson.candidates.find((c) => c.candidateId === token);
    const ledgerEntry = ledgerJson.entries.find((e) => e.starId === token);
    assert(
      liveCand && (liveCand.publication === 'withheld' || liveCand.publication === 'released'),
      `EXP4 ${cand.unitId} must be registered in v3-release.v1.json`
    );
    if (liveCand.publication === 'released') {
      assert(
        isLegitimatelyPromotedLedgerEntry(ledgerEntry, liveCand),
        `EXP4 ${cand.unitId} released without matching AI editorial approval in ledger`
      );
    }
    assert(ledgerEntry && ledgerEntry.sourceAuthentication?.status === 'UNRESOLVED' && ledgerEntry.rights?.status === 'UNRESOLVED', `EXP4 ${cand.unitId} sourceAuthentication/rights must stay UNRESOLVED`);
    assert(
      ledgerEntry && (
        ledgerEntry.contentDigest === cand.contentDigest
        || isLegitimatelyRevisedFromHistoricalDigest(ledgerEntry, cand, liveCand)
      ),
      `EXP4 ${cand.unitId} ledger contentDigest parity or legitimate revision`
    );
  }

  // 2. Clean-room & FORBIDDEN_BRIGHTNESS_5_STARS disclosure checks
  assert(evidenceFile.text.includes('OD-SRC-TB-01') && evidenceFile.text.includes('WIKISOURCE') && evidenceFile.text.includes('NAJ'), 'clean source declarations present');
  assert(evidenceFile.text.includes('FORBIDDEN_BRIGHTNESS_5_STARS'), 'FORBIDDEN_BRIGHTNESS_5_STARS disclosure in SOURCE_EVIDENCE');
  const unitsJson = JSON.parse(lfSha(EXP4_UNITS_PATH).text);
  assert(findExp4TrineDisclosureOffenders(unitsJson.units).length === 0, 'v3TrineDisclosure zero offenders');

  // 3. Prepared compilation & digest parity
  const prepared = deriveExp4PreparedRecords(REPO_ROOT);
  assert(prepared.cohortFileSha256 === packet.provenancePins.cohortSha256, 'cohortSha256 parity');
  assert(prepared.unitsFileSha256 === packet.provenancePins.unitsSha256, 'unitsSha256 parity');
  assert(lfSha(EXP4_PINS_PATH).sha256 === packet.provenancePins.registryPinsSha256, 'registryPinsSha256 parity');
  assert(JSON.stringify(prepared.splitCellGroups) === JSON.stringify(EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS), 'splitCellGroups');

  for (const cand of packet.candidates) {
    const rec = prepared.records.find((r) => r.definition.unitId === cand.unitId);
    assert(rec, `missing prepared record ${cand.unitId}`);
    assert(rec.recordId === cand.recordId, `recordId ${cand.unitId}`);
    assert(rec.contentDigest === cand.contentDigest, `contentDigest ${cand.unitId}`);
    assert(rec.sourceRevision === cand.sourceRevision, `sourceRevision ${cand.unitId}`);
    assert(rec.editorialVersion === cand.editorialVersion, `editorialVersion ${cand.unitId}`);
    const sup = cand.supersedesOnRelease;
    const derivedToken = 'v3u-' + Buffer.from(sup.unitId, 'utf8').toString('base64url');
    const derivedLive = v3RelJson.candidates.find((c) => c.candidateId === derivedToken);
    const derivedLedger = ledgerJson.entries.find((e) => e.starId === derivedToken);
    const derivedQaPath = path.join(REPO_ROOT, `docs/knowledge/releases/v3-interpretation-units/qa-findings/${derivedToken}-${sup.contentDigest.slice(0, 12)}-qa1.json`);
    let derivedQaOk = false;
    if (fs.existsSync(derivedQaPath)) {
      const qa = JSON.parse(fs.readFileSync(derivedQaPath, 'utf8'));
      derivedQaOk = qa?.starId === derivedToken && qa?.reviewedDigest === sup.contentDigest && qa?.verdict === 'defect_confirmed';
    }
    assert(
      derivedLive && derivedLive.publication === 'released' && (
        derivedLive.contentDigest === sup.contentDigest
        || isLegitimatelyRevisedFromHistoricalDigest(derivedLedger, sup, derivedLive)
        || (derivedQaOk && isLegitimatelyPromotedLedgerEntry(derivedLedger, derivedLive))
      ),
      `live :1 record ${sup.unitId}`
    );
  }

  // 4. Real ENGINE_CAST witness evaluation under live V2 authority & fail-closed checks
  const v1 = loadDomainContractAuthority(REPO_ROOT, Date.now(), {
    trustedBase: makeTrustedBase({ repoRoot: REPO_ROOT, revision: EXPECTED_V1_BASE })
  });
  const v2 = loadDomainContractAuthorityV2(REPO_ROOT, Date.now(), {
    trustedBase: makeTrustedBaseV2({ repoRoot: REPO_ROOT, revision: EXPECTED_V2_BASE }),
    v1Capability: v1.capability
  });
  const capability = combineDomainAuthority(v1.capability, v2.capability, {
    expectedRevisionV2: EXPECTED_V2_BASE
  });

  const evalWitness = (birth, capArg = capability, certaintyOverride = null) => {
    const { chart, calculationIdentity } = normalizedChartCastOf(birth);
    const { calendar } = convertB3(birth);
    const ch = prepared.prepareChart(chart, {
      engineVersion: 'b3-normalized-natal-v1',
      schoolId: DEFAULT_SCHOOL.id,
      calendarConvention: 'b3-vietnamese-utc7/v1',
      brightnessProfile: null,
      tuHoaTable: 'RUNTIME_ENGINE',
      chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
      hourBranch: hourBranchIndex(chart.input.hour),
      ...calculationIdentityFromProducer(calculationIdentity)
    });
    assert(ch.valid, 'prepared chart valid');
    return evaluateV3BatchUnderDomainContracts(prepared.handles, ch.handle, capArg, {
      calendarCertainty: certaintyOverride ?? calendar.certainty
    });
  };

  let witnessCount = 0;
  for (const cand of packet.candidates) {
    for (const [label, w] of Object.entries(cand.witnesses)) {
      const res = evalWitness(w.birth);
      const row = res.results.find((r) => r.unitId === cand.unitId);
      assert(row, `witness row ${cand.unitId}:${label}`);
      assert(row.result === w.expectedDecision, `${cand.unitId}:${label} expected ${w.expectedDecision}, got ${row.result}`);
      assert(Boolean(row.domainContracts?.lifted) === w.lifted, `${cand.unitId}:${label} lifted mismatch`);
      witnessCount++;
    }
    const posW = Object.values(cand.witnesses).find((w) => w.expectedDecision === 'APPLIES_UNDER_CONVENTION');
    const badCert = evalWitness(posW.birth, capability, 'BOUNDARY_UNCERTAIN');
    const badRow = badCert.results.find((r) => r.unitId === cand.unitId);
    assert(badRow.result !== 'APPLIES_UNDER_CONVENTION', `BOUNDARY_UNCERTAIN must fail closed on ${cand.unitId}`);
  }

  // 5. Explicit-over-derived fallback / override checks
  const derivedMock = [
    {
      candidateId: 'v3u-' + Buffer.from('P2:huu_bat:menh:1', 'utf8').toString('base64url'),
      definition: { unitId: 'P2:huu_bat:menh:1' },
      publicContent: { starId: 'huu_bat', palace: 'menh' },
      servedUnder: { decisions: ['MDC-LEVELC/1#OD-SUP-DERIVED-01'] }
    },
    {
      candidateId: 'v3u-' + Buffer.from('P2:ta_phu:no_boc:1', 'utf8').toString('base64url'),
      definition: { unitId: 'P2:ta_phu:no_boc:1' },
      publicContent: { starId: 'ta_phu', palace: 'no_boc' },
      servedUnder: { decisions: ['MDC-LEVELC/1#OD-SUP-DERIVED-01'] }
    }
  ];
  for (const sel of [{ starId: 'huu_bat', palaceId: 'menh' }, { starId: 'ta_phu', palaceId: 'no_boc' }]) {
    const inertOut = verifyExp4ExplicitOverDerivedPrecedence({
      selection: sel,
      derivedRecords: derivedMock,
      exp4Records: prepared.records,
      simulatedRelease: false
    });
    assert(inertOut.hasExplicitStar === false && inertOut.supersededDerivedUnitIds.length === 0, 'withheld EXP4 preserves :1');
    const simOut = verifyExp4ExplicitOverDerivedPrecedence({
      selection: sel,
      derivedRecords: derivedMock,
      exp4Records: prepared.records,
      simulatedRelease: true
    });
    assert(simOut.hasExplicitStar === true && simOut.supersededDerivedUnitIds.length === 1, 'simulated release supersedes :1');
    assert(simOut.selectedUnitIds.every((id) => EXP4_UNIT_IDS.includes(id)), 'selected units are EXP4 explicit only');
  }

  return {
    ok: true,
    cohortId: prepared.cohortId,
    units: EXP4_UNIT_IDS.length,
    witnessCount,
    claimedReleasedDelta: 0
  };
}

if (process.argv.includes('--check')) {
  const result = runExp4Verification();
  console.log(JSON.stringify(result));
}

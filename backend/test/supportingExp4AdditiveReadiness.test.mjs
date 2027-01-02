import test from 'node:test';
import assert from 'node:assert/strict';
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
  EXP4_REQUIRED_DECISION_KEYS,
  EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS,
  splitCellSiblingsOfExp4,
  deriveExp4PreparedRecords,
  findExp4TrineDisclosureOffenders,
  verifyExp4ExplicitOverDerivedPrecedence
} from '../src/knowledge/semantics/interpretationV3/supportingExp4Prepared.js';
import { supportingContextFamily, supportingExp4Family } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { reviewedDigest } from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { evaluateV3BatchUnderDomainContracts } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { PRIVATE_PUBLIC_TEXT, PUBLIC_MARKUP_CONTROL, rightsWordingIn, validPublicEditorial, recordOf } from '../src/knowledge/v3Release/v3Content.js';
import { sha256Hex } from '../src/knowledge/stars/starContent.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { combineDomainAuthority } from '../src/knowledge/semantics/domainContracts/authorityCombined.js';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { assertExp4HuuBatFormation } from './fixtures/supportingContextualRelease.mjs';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculationIdentityFromProducer } from '../src/engine/calculationIdentity.js';
import { runExp4Verification } from '../../docs/engineering/release-preparation/supporting-toan-thu-explicit-exp4-context-1/verify.mjs';
import { verifyLiveV3ReleaseIntegrity } from '../../scripts/qa/liveReleaseInvariants.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lfSha = (relPath) => {
  const raw = fs.readFileSync(path.join(REPO_ROOT, relPath));
  assert.equal(raw.includes(0x0d), false, `CRLF detected in ${relPath}`);
  assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${relPath}`);
  return createHash('sha256').update(raw.toString('utf8'), 'utf8').digest('hex');
};
const readJson = (relPath) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));

test('EXP-4 preserves frozen EXP23 pins, live v3-release 0-delta, and INERT/WITHHELD status', () => {
  const packet = readJson(EXP4_PACKET_PATH);
  assert.equal(packet.status, 'INERT');
  assert.equal(packet.publication, 'WITHHELD');
  assert.equal(packet.claimedReleasedDelta, 0);
  assert.equal(packet.ownerAuthorized, false);
  assert.equal(packet.releaseAuthorized, false);
  assert.equal(packet.readyForCarbonEditorialReview, true);

  const exp23 = packet.provenancePins.frozenExp23Pins;
  assert.equal(
    lfSha('docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/SOURCE_EVIDENCE.md'),
    exp23.sourceEvidenceSha256
  );
  assert.equal(
    lfSha('docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/explicit-exp23.authored.json'),
    exp23.authoredSha256
  );
  assert.equal(
    lfSha('backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-explicit-exp23-context-registry-pins.v1.json'),
    exp23.registryPinsSha256
  );
  assert.equal(
    lfSha('docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp23/explicit-exp23-units.json'),
    exp23.unitsSha256
  );

  const live = packet.provenancePins.immutableLiveReleasePins;
  const v3Text = fs.readFileSync(path.join(REPO_ROOT, live.v3ReleasePath), 'utf8');
  const ledText = fs.readFileSync(path.join(REPO_ROOT, live.aiReleaseLedgerPath), 'utf8');
  assert.equal(v3Text.includes('\r'), false, `CRLF detected in ${live.v3ReleasePath}`);
  assert.equal(ledText.includes('\r'), false, `CRLF detected in ${live.aiReleaseLedgerPath}`);
  const integrity = verifyLiveV3ReleaseIntegrity({
    root: REPO_ROOT,
    v3Text,
    ledText,
    baselineMetrics: { v3TotalRegistered: 1255, v3Released: 1246, v3Withheld: 9 },
    isDefaultLiveRead: true
  });
  const v3Rel = integrity.v3;
  const exp4Tokens = new Set(packet.candidates.map((c) => c.recordId.split('.').at(-1)));
  assert.equal(exp4Tokens.size, 3, 'EXP4 packet must contain 3 distinct unprefixed candidate tokens');
  let matchedReleased = 0;
  for (const cand of v3Rel.candidates) {
    if (exp4Tokens.has(cand.candidateId)) {
      assert.equal(cand.publication, 'released', `EXP4 candidate ${cand.candidateId} must be RELEASED after Stage 1B`);
      matchedReleased += 1;
    }
  }
  assert.equal(matchedReleased, 3, 'all 3 EXP4 candidates must be present and RELEASED in v3-release.v1.json');
});

test('EXP-4 additive preparation compiles cleanly without colliding with EXP23 family lookup', () => {
  const prepared = deriveExp4PreparedRecords(REPO_ROOT);
  assert.deepEqual(prepared.records.map((r) => r.definition.unitId), EXP4_UNIT_IDS);
  assert.deepEqual(prepared.splitCellGroups, EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS);
  assert.deepEqual(splitCellSiblingsOfExp4('P2:huu_bat:menh:2'), ['P2:huu_bat:menh:2', 'P2:huu_bat:menh:3']);
  assert.equal(splitCellSiblingsOfExp4('P2:ta_phu:no_boc:2'), null);

  const exp4Units = readJson(EXP4_UNITS_PATH).units;
  const exp23Units = readJson('docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp23/explicit-exp23-units.json').units;
  for (const uid of EXP4_UNIT_IDS) {
    const u4 = exp4Units.find((u) => u.unitId === uid);
    const u23 = exp23Units.find((u) => u.unitId === uid);
    assert.ok(u4 && u23);
    assert.equal(supportingExp4Family(uid, reviewedDigest(u4))?.id, 'supporting-toan-thu-j2-explicit-exp4');
    assert.equal(supportingExp4Family(uid, reviewedDigest(u23)), null);
    assert.equal(supportingContextFamily(uid)?.id, 'supporting-toan-thu-j2-explicit-exp23');
  }

  const unionDecisions = new Set(exp4Units.flatMap((u) => u.blockers));
  assert.deepEqual([...unionDecisions].sort(), [...EXP4_REQUIRED_DECISION_KEYS].sort());

  // ADVISORY-1 parity check: prepared records must produce exact same sourceRevision, editorialVersion,
  // and contentDigest as v3Content.recordOf + v3Inputs.semanticUnit (stripping expected/witnesses/coverage).
  const cohort = readJson(EXP4_COHORT_PATH);
  const packet = readJson(EXP4_PACKET_PATH);
  const relations = readJson('docs/knowledge/research/v3-domain-rulings-p1/relations.json').relations;
  const sourcesMap = new Map(cohort.sources.map((s) => [s.id, s]));
  const semanticUnit = (u) =>
    Object.fromEntries(Object.entries(u).filter(([k]) => !['expected', 'witnesses', 'coverage'].includes(k)));
  for (let i = 0; i < prepared.records.length; i++) {
    const rec = prepared.records[i];
    const cand = cohort.candidates[i];
    const rawUnit = exp4Units.find((u) => u.unitId === cand.unitId);
    const pktCand = packet.candidates.find((c) => c.unitId === cand.unitId);
    const refs = [...new Set(cand.sentenceMap.flatMap((m) => m.sourceIds))].sort().map((id) => sourcesMap.get(id));
    const v3Def = {
      schema: 'b3.v3-publication-definition/1',
      unitId: cand.unitId,
      scope: cand.scope,
      clause: rawUnit.clause,
      clauseSha256: sha256Hex(rawUnit.clause),
      anchors: cand.anchors,
      condition: rawUnit.condition,
      exclusion: rawUnit.exclusion,
      conventions: rawUnit.conventions,
      alternatives: rawUnit.alternatives,
      attributes: {
        valence: rawUnit.valence,
        domains: rawUnit.domains,
        sourceTiming: rawUnit.timing,
        nature: rawUnit.nature ?? null
      },
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      lineage: {
        unit: semanticUnit(rawUnit),
        sourceRefs: refs,
        relations: relations.filter((rel) => rel.left === cand.unitId || rel.right === cand.unitId)
      }
    };
    const canonicalRec = recordOf(v3Def, {
      candidateVersion: cand.editorialVersion,
      editorial: cand.editorial,
      sentenceMap: cand.sentenceMap,
      servedUnder: cand.servedUnder
    });
    assert.equal(Object.hasOwn(rec.definition.lineage.unit, 'coverage'), false);
    assert.equal(rec.sourceRevision, canonicalRec.sourceRevision);
    assert.equal(rec.editorialVersion, canonicalRec.editorialVersion);
    assert.equal(rec.contentDigest, canonicalRec.contentDigest);
    assert.equal(pktCand.sourceRevision, canonicalRec.sourceRevision);
    assert.equal(pktCand.editorialVersion, canonicalRec.editorialVersion);
    assert.equal(pktCand.contentDigest, canonicalRec.contentDigest);
  }
});

test('EXP-4 predicates evaluate real ENGINE_CAST positive, negative, near-miss, excluded & L-10 unresolved witnesses', () => {
  const packet = readJson(EXP4_PACKET_PATH);
  const prepared = deriveExp4PreparedRecords(REPO_ROOT);
  const v1 = loadDomainContractAuthority(REPO_ROOT, Date.now(), {
    trustedBase: makeTrustedBase({ repoRoot: REPO_ROOT, revision: packet.authorityBaseline.v1Base })
  });
  const v2 = loadDomainContractAuthorityV2(REPO_ROOT, Date.now(), {
    trustedBase: makeTrustedBaseV2({ repoRoot: REPO_ROOT, revision: packet.authorityBaseline.v2Base }),
    v1Capability: v1.capability
  });
  const capability = combineDomainAuthority(v1.capability, v2.capability, {
    expectedRevisionV2: packet.authorityBaseline.v2Base
  });

  const evalBirth = (birth, capArg = capability, certaintyOverride = null) => {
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
    assert.equal(ch.valid, true);
    return evaluateV3BatchUnderDomainContracts(prepared.handles, ch.handle, capArg, {
      calendarCertainty: certaintyOverride ?? calendar.certainty
    });
  };

  for (const cand of packet.candidates) {
    for (const [label, w] of Object.entries(cand.witnesses)) {
      const res = evalBirth(w.birth);
      const row = res.results.find((r) => r.unitId === cand.unitId);
      assert.ok(row, `Missing row for ${cand.unitId}:${label}`);
      assert.equal(row.result, w.expectedDecision, `${cand.unitId}:${label}`);
      assert.equal(Boolean(row.domainContracts?.lifted), w.lifted, `${cand.unitId}:${label} lifted`);
    }

    // Fail-closed boundary: uncomputed/uncertain calendar or invalid capability must never lift positive witnesses.
    const posWitness = Object.values(cand.witnesses).find((w) => w.expectedDecision === 'APPLIES_UNDER_CONVENTION');
    const badCertRes = evalBirth(posWitness.birth, capability, 'BOUNDARY_UNCERTAIN');
    const badCertRow = badCertRes.results.find((r) => r.unitId === cand.unitId);
    assert.notEqual(badCertRow.result, 'APPLIES_UNDER_CONVENTION');

    const badCapRes = evalBirth(posWitness.birth, null);
    assert.equal(badCapRes.valid, false);
  }
});

test('EXP-4 respects explicit_rule > derived_fallback precedence on live Stage-1B runtime', () => {
  const prepared = deriveExp4PreparedRecords(REPO_ROOT);
  const v3Rel = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const derivedRecords = ['P2:huu_bat:menh:1', 'P2:ta_phu:no_boc:1'].map((uid) => {
    const cid = 'v3u-' + Buffer.from(uid, 'utf8').toString('base64url');
    const found = v3Rel.candidates.find((c) => c.candidateId === cid);
    assert.ok(found && found.publication === 'released', `Expected live released ${uid}`);
    return {
      candidateId: found.candidateId,
      definition: { unitId: uid },
      publicContent: found.publicContent,
      servedUnder: { decisions: ['MDC-LEVELC/1#OD-SUP-DERIVED-01'] }
    };
  });

  // 1. Live runtime now serves promoted EXP-4 explicit units on positive witnesses and suppresses :1.
  assert.equal(defaultV3Release.warm(), true);
  const liveHuuBat = defaultV3Release.interpretIdentified(
    { day: 20, month: 11, year: 1971, hour: 20, gender: 1 },
    { starId: 'huu_bat', palaceId: 'menh' }
  );
  assertExp4HuuBatFormation(liveHuuBat,
    normalizedChartCastOf({ day: 20, month: 11, year: 1971, hour: 20, gender: 1 }).chart,
    v3Rel, readJson('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));

  const liveHuuBatLimb2 = defaultV3Release.interpretIdentified(
    { day: 8, month: 3, year: 1970, hour: 12, gender: 1 },
    { starId: 'huu_bat', palaceId: 'menh' }
  );
  assert.equal(liveHuuBatLimb2.response.availability, 'released');
  assert.ok(liveHuuBatLimb2.served.some((s) => s.unitId === 'P2:huu_bat:menh:3'));
  assert.equal(liveHuuBatLimb2.served.some((s) => s.unitId === 'P2:huu_bat:menh:1'), false);
  // This witness has Hữu Bật but no Tả Phù at Mệnh; no FD-03 peer may appear.
  assert.equal(liveHuuBatLimb2.served.some((s) => s.unitId === 'P3:formation:ta_huu_dong_cung:1'), false);

  const liveTaPhu = defaultV3Release.interpretIdentified(
    { day: 2, month: 1, year: 1970, hour: 6, gender: 1 },
    { starId: 'ta_phu', palaceId: 'no_boc' }
  );
  assert.equal(liveTaPhu.response.availability, 'released');
  assert.deepEqual(liveTaPhu.served.map((s) => s.unitId), ['P2:ta_phu:no_boc:2']);
  assert.equal(liveTaPhu.served.some((s) => s.unitId === 'P2:ta_phu:no_boc:1'), false);

  // 2. Fallback helper: WITHHELD preserves :1; simulated release supersedes :1
  for (const [sel, exp4Ids, derivedId] of [
    [{ starId: 'huu_bat', palaceId: 'menh' }, ['P2:huu_bat:menh:2', 'P2:huu_bat:menh:3'], 'P2:huu_bat:menh:1'],
    [{ starId: 'ta_phu', palaceId: 'no_boc' }, ['P2:ta_phu:no_boc:2'], 'P2:ta_phu:no_boc:1']
  ]) {
    const withheld = verifyExp4ExplicitOverDerivedPrecedence({
      selection: sel,
      derivedRecords,
      exp4Records: prepared.records,
      simulatedRelease: false
    });
    assert.equal(withheld.hasExplicitStar, false);
    assert.deepEqual(withheld.selectedUnitIds, [derivedId]);
    assert.deepEqual(withheld.supersededDerivedUnitIds, []);

    const released = verifyExp4ExplicitOverDerivedPrecedence({
      selection: sel,
      derivedRecords,
      exp4Records: prepared.records,
      simulatedRelease: true
    });
    assert.equal(released.hasExplicitStar, true);
    assert.deepEqual(released.selectedUnitIds, exp4Ids);
    assert.deepEqual(released.supersededDerivedUnitIds, [derivedId]);
  }
});

test('EXP-4 has zero v3TrineDisclosure offenders, clean public prose, and passes verify.mjs --check', () => {
  const units = readJson(EXP4_UNITS_PATH).units;
  assert.deepEqual(findExp4TrineDisclosureOffenders(units), []);

  const authored = readJson(EXP4_COHORT_PATH);
  const HAN_RE = /\p{Script=Han}/u;
  const INTERNAL_ID_RE = /\b(?:MDC-[A-Z0-9-]+|SUP-[A-Z0-9-]+|P2-[A-Z0-9-]+|OD-[A-Z0-9-]+|PRE553|J2:|L-10|HAO-B|JI-B|SZ-[AB])\b/;
  for (const cand of authored.candidates) {
    assert.equal(validPublicEditorial(cand.editorial), true, `validPublicEditorial ${cand.unitId}`);
    const texts = [
      ...cand.editorial.paragraphs,
      cand.editorial.conditionVi,
      cand.editorial.exclusionVi,
      cand.editorial.cautionVi,
      cand.editorial.detailVi,
      cand.editorial.relationNoticeVi,
      cand.editorial.attributionVi,
      cand.editorial.sourceDisclosureVi
    ];
    for (const t of texts) {
      assert.equal(HAN_RE.test(t), false, `Han leak in ${cand.unitId}`);
      assert.equal(INTERNAL_ID_RE.test(t), false, `Internal ID leak in ${cand.unitId}`);
      assert.equal(PRIVATE_PUBLIC_TEXT.test(t), false, `PRIVATE_PUBLIC_TEXT in ${cand.unitId}`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(t.replace(/[\t\n\r]/g, '')), false, `Markup in ${cand.unitId}`);
      assert.deepEqual(personalPredictionHits(t), [], `Rule G in ${cand.unitId}`);
    }
    assert.equal(rightsWordingIn({
      starId: cand.anchors.hostStarId,
      palace: cand.anchors.functionPalaceId,
      cohostStarIds: cand.anchors.cohostStarIds,
      polarity: 'mixed',
      paragraphs: cand.editorial.paragraphs,
      conditionVi: cand.editorial.conditionVi,
      exclusionVi: cand.editorial.exclusionVi,
      cautionVi: cand.editorial.cautionVi,
      sourceExplanationVi: cand.editorial.detailVi,
      relationNoticeVi: cand.editorial.relationNoticeVi,
      attributionVi: cand.editorial.attributionVi,
      sourceDisclosureVi: cand.editorial.sourceDisclosureVi
    }), false);
  }

  const verified = runExp4Verification();
  assert.deepEqual(verified, {
    ok: true,
    cohortId: 'supporting-toan-thu-explicit-exp4-context-1',
    units: 3,
    witnessCount: 17,
    claimedReleasedDelta: 0
  });
});

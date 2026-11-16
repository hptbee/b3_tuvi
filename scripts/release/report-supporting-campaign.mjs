/** Read-only campaign census. General knowledge never becomes contextual publication. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {listCatalogStars} from '../../backend/src/engine/starCatalog.js';
import {listFunctionPalaces} from '../../backend/src/engine/palaceCatalog.js';
import {CANONICAL_SUPPORTING_STAR_IDS, contentDigestOf} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {createSupportingStarReleaseRuntime} from '../../backend/src/knowledge/stars/supportingStarRelease.js';
import {readSupportingInputs, deriveSupportingStarRelease} from '../../backend/scripts/buildStarRelease.mjs';
import {loadSupportingContextSources,loadSupportingThienKhongDaoSources,loadSupportingTueCaiTuongSources,loadSupportingLuuHaPhaToaiSources,loadSupportingKiepSatSources,loadSupportingToanThuWave3Sources} from '../../backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {compileP2Placement} from '../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {readV3Inputs} from '../../backend/scripts/buildV3Release.mjs';
import {validateContextualSources} from '../../docs/engineering/supporting-campaign/contextual-sources/validate.mjs';
import {validate as validateThienKhongSources} from '../../docs/engineering/supporting-campaign/thien-khong-menh/validate.mjs';
import {validate as validateTueTuongSources} from '../../docs/engineering/supporting-campaign/tue-cai-tuong-menh/validate.mjs';
import {validate as validateLuuPhaSources} from '../../docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/validate.mjs';
import {buildPlacementCoverage} from '../../docs/engineering/supporting-campaign/placement/build.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DEST = 'docs/engineering/supporting-campaign/inventory.generated.json';
const COMPLETION = 'docs/engineering/release-preparation/supporting-individual-successors/catalog-completion.json';
const HISTORICAL = 'docs/engineering/release-preparation/supporting-backlog/matrix.generated.json';
const CONTEXT = 'docs/engineering/supporting-campaign/contextual-sources';
const KHONG = 'docs/engineering/supporting-campaign/thien-khong-menh';
const TUE_TUONG = 'docs/engineering/supporting-campaign/tue-cai-tuong-menh';
const LUU_PHA = 'docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context';
const PLACEMENT = 'docs/engineering/supporting-campaign/placement/coverage.generated.json';
const HEADINGS = 'docs/engineering/supporting-campaign/palace-source-index/census.generated.json';
const ARTIFACT = 'backend/src/knowledge/stars/supporting-star-release.v1.json';
// Timestamp of the verified integration baseline; explicit and deterministic, not a floating approval clock.
export const EVALUATION_AS_OF = '2026-11-14T16:55:00.000Z';
const sha256 = value => createHash('sha256').update(value).digest('hex');
const unique = (rows, key, label) => {
  assert.equal(new Set(rows.map(row => row[key])).size, rows.length, `Duplicate ${label}`);
  return new Map(rows.map(row => [row[key], row]));
};

export function verifySourceSpan(text, source, evidence) {
  assert.ok(source?.path, `Missing source definition: ${evidence.source}`);
  const lines = text.replaceAll('\r\n', '\n').split('\n');
  assert.ok(Number.isInteger(evidence.startLine) && evidence.startLine > 0 && Number.isInteger(evidence.endLine) && evidence.endLine >= evidence.startLine && evidence.endLine <= lines.length, 'Invalid source span');
  const selected = lines.slice(evidence.startLine - 1, evidence.endLine).join('\n');
  assert.equal(sha256(selected), evidence.lfSha256, `Source span mismatch: ${evidence.source}`);
  return {file: source.path, source: evidence.source, startLine: evidence.startLine, endLine: evidence.endLine,
    lfSha256: evidence.lfSha256, sourceFamily: source.family ?? null, editionId: source.editionId ?? null};
}

export function readCampaignInputs(root = ROOT) {
  const manifest = new Map();
  const pin = file => {
    assert.ok(!path.isAbsolute(file) && !file.split('/').includes('..'), 'Unsafe evidence path');
    const bytes = fs.readFileSync(path.join(root, file));
    manifest.set(file, sha256(bytes));
    return bytes;
  };
  const read = file => JSON.parse(pin(file));
  const texts = readSupportingInputs(root);
  assert.equal(texts.revisionProblem, null, 'Canonical supporting inputs are invalid');
  const packet = JSON.parse(texts.packet);
  const {artifact: derivedArtifact, evaluation} = deriveSupportingStarRelease(texts, {now: Date.parse(EVALUATION_AS_OF)});
  const artifact = read(ARTIFACT);
  assert.deepEqual(artifact, derivedArtifact, 'Committed supporting artifact differs from governed derivation');
  const v3Inputs = readV3Inputs(undefined, root);
  assert.equal(v3Inputs.revisionProblem, null, 'Canonical V3 inputs are invalid');
  const v3Packet = JSON.parse(v3Inputs.packet);
  const v3Artifact = read('backend/src/knowledge/v3Release/v3-release.v1.json');
  const completion = read(COMPLETION), historical = read(HISTORICAL);
  for (const file of ['backend/src/engine/starCatalog.js', 'backend/src/engine/palaceCatalog.js',
    'backend/src/knowledge/stars/supportingRegistrations.js', 'backend/src/knowledge/stars/supportingStarContent.js',
    'backend/src/knowledge/stars/supportingStarRelease.js']) pin(file);
  // Pins stay byte-exact. LF source hashes are checked separately without rewriting source bytes.
  for (const source of Object.values(packet.sourceFiles)) {
    pin(source.path); // Source families retain different terminal-newline conventions; raw pins never replace their declared hashes.
  }
  const span = evidence => {
    const source = packet.sourceFiles[evidence.source];
    assert.ok(source, `Missing source definition: ${evidence.source}`);
    return verifySourceSpan(pin(source.path).toString('utf8'), source, evidence);
  };
  const palaces = listFunctionPalaces();
  const palaceNames = new Map(palaces.map(p => [p.canonicalName, p.palaceId]));
  const catalog = listCatalogStars().filter(row => row.category === 'phu_tinh');
  const names = new Map(catalog.map(row => [row.displayName, row.starId]));
  const contextualClaims = [];
  packet.records.forEach((record, ri) => (record.conditions ?? []).forEach((condition, ci) => {
    const tokens = [condition.palaceToken, condition.functionalPalaceVi,
      ...(condition.kind === 'SOURCE_PROSE_ONLY_CONTEXTUAL' && condition.bodyNotFunctionalPalace ? condition.sourceTokens ?? [] : [])];
    let palaceIds = [...new Set([...tokens.map(token => palaceNames.get(token)).filter(Boolean),
      ...(palaces.some(p => p.palaceId === condition.palaceId) ? [condition.palaceId] : [])])];
    // Explicit scoped successor: the canonical key and source span identify this disjunction.
    // No general prose search or automatic palace inference is used.
    if (record.starId === 'giai_than' && condition.key === 'dien_or_tai_toa_thu') palaceIds = ['dien_trach', 'tai_bach'];
    if (!palaceIds.length) return;
    assert.ok(condition.evidence?.length, 'A located contextual clause requires source evidence');
    const anchorIds = [record.starId];
    if (condition.scope === 'PAIR_ONLY' && condition.sourceSubject && names.has(condition.sourceSubject)) anchorIds.push(names.get(condition.sourceSubject));
    contextualClaims.push({id: `${record.starId}:conditions:${ci}`, starIds: [...new Set(anchorIds)], palaceIds,
      canonicalRecordId: record.recordId, effectivePacketPointer: `/records/${ri}/conditions/${ci}`,
      kind: condition.kind, scope: condition.scope ?? null, operandBinding: condition.operandBinding ?? condition.binding ?? condition.schoolBinding ?? 'NOT_EXECUTABLE',
      evidence: condition.evidence.map(span)});
  }));
  // Two reviewed private source proposals stay outside canonical/runtime registration.
  // Validate their existing packet before using exact identities; no prose/name inference.
  validateContextualSources(file => pin(file).toString('utf8').replaceAll('\r\n', '\n'), {verifyEngine:false});
  pin(CONTEXT + '/validate.mjs');
  const privatePacket = read(CONTEXT + '/candidates.authored.json');
  const privateSources = read(CONTEXT + '/sources.json');
  for (const [i,record] of privatePacket.records.entries()) {
    const evidence = [record.sourceEvidence, ...record.sourceContextEvidence].map(e => {
      const source = privateSources.sources[e.source];
      return verifySourceSpan(pin(source.path).toString('utf8'),
        {...source, family:privateSources.source.family, editionId:privateSources.source.editionId},
        {...e, lfSha256:e.spanLfSha256});
    });
    contextualClaims.push({id:record.proposalId,starIds:[record.starId],palaceIds:[record.palaceId],
      privateProposalPointer:{file:CONTEXT+'/candidates.authored.json',pointer:`/records/${i}`},
      scope:'PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED',operandBinding:'SOURCE_CONTEXT_UNRESOLVED',evidence});
  }
  validateThienKhongSources(file=>pin(file).toString('utf8'),{verifyEngine:false});
  pin(KHONG+'/validate.mjs');
  const khongPacket=read(KHONG+'/candidates.authored.json'),khongSources=read(KHONG+'/sources.json');
  for(const [i,record] of khongPacket.records.entries()){
    const evidence=[record.sourceEvidence,...record.sourceContextEvidence].map(e=>{
      const source=khongSources.sources[e.source];
      return verifySourceSpan(pin(source.path).toString('utf8'),{...source,family:khongSources.workingPdf.sourceFamily,editionId:khongSources.workingPdf.edition},{...e,lfSha256:e.spanLfSha256});
    });
    contextualClaims.push({id:record.proposalId,starIds:[record.starId],palaceIds:[record.palaceId],cohostStarIds:record.cohostStarIds,
      privateProposalPointer:{file:KHONG+'/candidates.authored.json',pointer:`/records/${i}`},scope:'PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED',
      operandBinding:record.cohostStarIds.includes('hong_loan')?'SOURCE_PROFILE_AMBIGUOUS':'SCOPED_SOURCE_READING_NOT_REGISTERED',evidence});
  }
  validateTueTuongSources(file=>pin(file).toString('utf8'),{verifyEngine:false});
  pin(TUE_TUONG+'/validate.mjs');
  const tueTuongPacket=read(TUE_TUONG+'/candidates.authored.json'),tueTuongSources=read(TUE_TUONG+'/sources.json');
  for(const [i,record]of tueTuongPacket.records.entries()){
    const evidence=[record.sourceEvidence,...record.sourceContextEvidence].map(e=>{
      const source=tueTuongSources.sources[e.source];
      return verifySourceSpan(pin(source.path).toString('utf8'),{...source,family:tueTuongSources.workingPdf.sourceFamily,editionId:tueTuongSources.workingPdf.edition},{...e,lfSha256:e.spanLfSha256});
    });
    contextualClaims.push({id:record.proposalId,starIds:[record.starId],palaceIds:[record.palaceId],cohostStarIds:record.cohostStarIds,
      privateProposalPointer:{file:TUE_TUONG+'/candidates.authored.json',pointer:`/records/${i}`},scope:'PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED',
      operandBinding:record.predicateProposal.sourceReadingStatus,evidence});
  }
  validateLuuPhaSources(file=>pin(file).toString('utf8'),{verifyEngine:false});
  pin(LUU_PHA+'/validate.mjs');
  const luuPhaPacket=read(LUU_PHA+'/candidates.authored.json'),luuPhaSources=read(LUU_PHA+'/sources.json');
  for(const [i,record]of luuPhaPacket.records.entries()){
    const evidence=[record.sourceEvidence,...record.sourceContextEvidence].map(e=>{
      const source=luuPhaSources.sources[e.source];
      return verifySourceSpan(pin(source.path).toString('utf8'),{...source,family:luuPhaSources.workingPdf.sourceFamily,editionId:luuPhaSources.workingPdf.edition},{...e,lfSha256:e.spanLfSha256});
    });
    contextualClaims.push({id:record.proposalId,starIds:[record.starId],palaceIds:[record.palaceId],cohostStarIds:record.cohostStarIds,
      privateProposalPointer:{file:LUU_PHA+'/candidates.authored.json',pointer:`/records/${i}`},scope:'PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED',
      operandBinding:record.predicateProposal.sourceReadingStatus,requiredCalculationIdentity:record.requiredCalculationIdentity,evidence});
  }
  const placementCoverage = read(PLACEMENT);
  assert.deepEqual(placementCoverage,JSON.parse(JSON.stringify(buildPlacementCoverage(root))),'Placement evidence index is stale'); // Compare the serialized JSON boundary, which omits undefined fields.
  pin('docs/engineering/supporting-campaign/placement/build.mjs');
  pin('docs/engineering/supporting-campaign/placement/input-pins.json');
  const compiledSourceUnits=[];
  for(const descriptorPath of ['supporting-context-registry-pins.v1.json','supporting-thien-khong-context-registry-pins.v1.json','supporting-tue-cai-tuong-context-registry-pins.v1.json','supporting-luu-ha-pha-toai-context-registry-pins.v1.json','supporting-pha-toai-r2-context-registry-pins.v1.json','supporting-kiep-sat-context-registry-pins.v1.json','supporting-toan-thu-wave3-context-registry-pins.v1.json']){
    const file='backend/src/knowledge/semantics/interpretationV3/'+descriptorPath,descriptor=read(file);
    for(const sourceFile of Object.keys(descriptor.files))pin(sourceFile);
  }
  for(const [loader,family] of [[loadSupportingContextSources,'SUPPORTING_T1'],[loadSupportingThienKhongDaoSources,'SUPPORTING_T1'],[loadSupportingTueCaiTuongSources,'SUPPORTING_T1'],[loadSupportingLuuHaPhaToaiSources,'SUPPORTING_T1'],[loadSupportingKiepSatSources,'SUPPORTING_T1'],[loadSupportingToanThuWave3Sources,'SUPPORTING_TOAN_THU']])for(const {packet:sourcePacket,context}of loader(root).contexts)for(const raw of sourcePacket.units){
    const result=compileP2Placement({...context,raw});assert.equal(result.valid,true,'Private source compilation failed');
    assert.equal(result.sourceFamily,family);assert.equal(result.unit.status.editorialRelease.state,'WITHHELD');
    compiledSourceUnits.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace});
  }
  pin('backend/src/knowledge/semantics/interpretationV3/p2Encoding.js');
  pin('backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js');
  const headingIndex=read(HEADINGS);
  pin('docs/engineering/supporting-campaign/palace-source-index/build.py');
  return {compiledSourceUnits, headingIndex, catalog, palaceIds: palaces.map(p => p.palaceId), canonicalIds: [...CANONICAL_SUPPORTING_STAR_IDS],
    artifact, records: packet.records, evaluation, completion, historical, contextualClaims, v3Packet, v3Artifact, placementCoverage,
    pins: {effectiveSupportingPacketSha256: sha256(texts.packet), effectiveV3PacketSha256: sha256(v3Inputs.packet),
      files: [...manifest].sort(([a], [b]) => a.localeCompare(b, 'en')).map(([file, hash]) => ({file, sha256: hash}))}};
}

export function buildSupportingCampaign(input) {
  const {compiledSourceUnits, headingIndex, catalog, palaceIds, canonicalIds, artifact, records, evaluation, completion, historical, contextualClaims, v3Packet, v3Artifact, placementCoverage, pins} = input;
  assert.equal(catalog.length, 79, 'Supporting catalog identity count changed');
  const stars = unique(catalog, 'starId', 'catalog identity');
  assert.equal(palaceIds.length, 12); assert.equal(new Set(palaceIds).size, 12);
  assert.equal(new Set(canonicalIds).size, canonicalIds.length, 'Duplicate canonical identity');
  // A star's primary record is `supporting-stars-v1.<starId>`; a declared secondary record (OD-SUP-TQ-01) is
  // `supporting-stars-v1.<starId>.<scope>` and is reported beside it, never in its place.
  const isPrimary = record => record.recordId === `supporting-stars-v1.${record.starId}`;
  const canonical = new Set(canonicalIds), sourceRecords = unique(records.filter(isPrimary), 'starId', 'canonical source record');
  const secondaryRecords = records.filter(record => !isPrimary(record));
  const items = unique(artifact.stars, 'starId', 'artifact identity');
  const keyOf = result => result.recordKey ?? result.starId;
  const assessed = unique(evaluation.records.filter(result => keyOf(result) === result.starId), 'starId', 'evaluation identity');
  const assessedSecondary = new Map(evaluation.records.filter(result => keyOf(result) !== result.starId).map(result => [`supporting-stars-v1.${keyOf(result)}`, result]));
  assert.deepEqual([...assessedSecondary.keys()].sort(), secondaryRecords.map(record => record.recordId).sort(), 'Secondary record identity mismatch');
  for (const set of [new Set(sourceRecords.keys()), new Set(items.keys()), new Set(assessed.keys())]) assert.deepEqual([...set].sort(), [...canonical].sort(), 'Canonical identity mismatch');
  assert.ok(canonicalIds.every(id => stars.has(id)), 'Canonical identity outside supporting catalog');
  assert.deepEqual(evaluation.fileReasons, [], 'Invalid source/review inputs');
  const prior = unique(completion.rows, 'starId', 'prior triage identity');
  assert.deepEqual([...prior.keys()].sort(), [...stars.keys()].sort(), 'Prior triage catalog mismatch');
  const history = unique(historical.rows, 'starId', 'historical identity');
  const runtime = createSupportingStarReleaseRuntime(artifact);
  assert.equal(runtime.artifactValid, true);
  const rows = catalog.map(({starId, displayName}) => {
    const record = sourceRecords.get(starId), item = items.get(starId), result = assessed.get(starId), previous = prior.get(starId);
    const secondary = secondaryRecords.filter(other => other.starId === starId).map(other => ({record: other, result: assessedSecondary.get(other.recordId)}));
    if (record) {
      assert.equal(record.contentDigest, contentDigestOf(record.publicContent), `Current content digest mismatch: ${starId}`);
      const eligible = [{record, result}, ...secondary].filter(pair => pair.result.eligible);
      assert.equal(item.publication, eligible.length === 1 ? 'released' : 'withheld', `Release evaluation mismatch: ${starId}`);
      if (eligible.length === 1) assert.equal(item.contentDigest, eligible[0].record.contentDigest, `Artifact digest mismatch: ${starId}`);
      assert.equal(runtime.entry(starId)?.publication.state, item.publication, `Runtime projection mismatch: ${starId}`);
    } else assert.equal(secondary.length, 0, `Secondary record without a primary record: ${starId}`);
    const recordState = (pair) => pair.result.eligible && item.publication === 'released' && item.contentDigest === pair.record.contentDigest ? 'RELEASED' : 'WITHHELD';
    return {starId, displayName, identity: record ? {nameHan: record.nameHan ?? null, aliases: record.aliases ?? [], status: record.identity?.status ?? null} : {nameHan: null, aliases: [], status: 'CATALOG_IDENTITY_ONLY_IN_THIS_REPORT'},
      general: record ? {canonical: true, recordId: record.recordId, sourceRevision: record.sourceRevision, contentDigest: record.contentDigest,
        editorialVersion: record.editorialVersion, publication: item.publication.toUpperCase(),
        ...(secondary.length ? {primaryRecordPublication: recordState({record, result}), secondaryRecords: secondary.map(pair => ({recordId: pair.record.recordId,
          sourceRevision: pair.record.sourceRevision, contentDigest: pair.record.contentDigest, editorialVersion: pair.record.editorialVersion, publication: recordState(pair),
          releaseReasons: pair.result.reasons, sourceAuthentication: pair.result.provenance?.sourceAuthentication ?? 'unverified', rights: pair.result.rightsStatus}))} : {}),
        runtimeProjection: runtime.entry(starId).publication.state.toUpperCase(),
        releaseReasons: result.reasons, sourceAuthentication: result.provenance?.sourceAuthentication ?? 'unverified',
        rights: result.rightsStatus, realChartHttpReact: 'NOT_EXECUTED_BY_INVENTORY'} : {canonical: false, publication: 'NOT_REGISTERED', runtimeProjection: 'NOT_REGISTERED',
        blockers: ['NOT_REGISTERED', 'INDIVIDUAL_SOURCE_AND_IDENTITY_REASSESSMENT_REQUIRED'], realChartHttpReact: 'NOT_EXECUTED_BY_INVENTORY'},
      priorTriage: {file: COMPLETION, pointer: `/rows/${completion.rows.indexOf(previous)}`, source: previous.source, authored: previous.l1Authored,
        recordedBlocker: previous.blocker, authority: 'HISTORICAL_LEAD_NOT_CURRENT_DOMAIN_DECISION'},
      placement: {scope: 'EXISTING_PROFILE_SPECIFIC_REPOSITORY_REFERENCES_NOT_NEW_GLOBAL_VERIFICATION',
        classifications: previous.placement?.classifications ?? [], evidence: previous.placement?.evidence ?? history.get(starId)?.placementEvidence ?? [],
        successor:{file:PLACEMENT,pointer:`/rows/${placementCoverage.rows.findIndex(row=>row.starId===starId)}`,scope:'FINITE_SOURCE_PROFILE_EVIDENCE_NOT_GLOBAL_VERIFICATION'}}};
  });
  const claims = unique(contextualClaims, 'id', 'contextual claim');
  for (const claim of claims.values()) {
    assert.ok(claim.starIds.every(id => stars.has(id)), 'Context claim identity outside catalog');
    assert.ok((claim.cohostStarIds??[]).every(id=>listCatalogStars().some(s=>s.starId===id)),'Context cohost identity outside catalog');
    assert.ok(claim.palaceIds.every(id => palaceIds.includes(id)), 'Physical branch/body overlay is not a functional palace');
    assert.ok(claim.evidence.length && claim.evidence.every(e => /^[a-f0-9]{64}$/u.test(e.lfSha256)), 'Context claim lacks pinned source span');
  }
  const v3Records = unique(v3Packet.records, 'starId', 'V3 record');
  const v3Items = unique(v3Artifact.candidates, 'candidateId', 'V3 candidate');
  assert.deepEqual([...v3Records.keys()].sort(), [...v3Items.keys()].sort(), 'V3 identity mismatch');
  // PublicContent carries the authoritative subject; tokens and prose are never parsed for star/palace identity.
  const supportingUnits = v3Packet.records.filter(record => stars.has(record.publicContent?.starId));
  // Discovery and precise clauses are independent dimensions in the existing948 cells.
  // A group heading never becomes an individual claim or an executable predicate.
  assert.equal(headingIndex.schema,'b3.supporting-palace-heading-census/1');
  assert.equal(headingIndex.authority,'SOURCE_DISCOVERY_ONLY_NOT_INTERPRETATION_IDENTITY_APPROVAL_OR_PUBLICATION');
  assert.equal(headingIndex.scope.sourceConditionsExecutable,false);
  assert.equal(headingIndex.scope.bodyMentionsSearched,false);
  assert.equal(headingIndex.source.sourceAuthentication,'UNRESOLVED');assert.equal(headingIndex.source.rights,'UNRESOLVED');
  const headings=unique(headingIndex.headings,'id','palace heading'),headingCells=new Map();
  for(const [star,palace,individual,group] of headingIndex.locatedCells){
    assert.ok(stars.has(star)&&palaceIds.includes(palace),'Heading identity outside catalog');
    const key=`${star}:${palace}`;assert.ok(!headingCells.has(key),'Duplicate heading cell');
    assert.ok(individual.length+group.length>0,'Empty located heading cell');
    for(const [refs,kind] of [[individual,'INDIVIDUAL'],[group,'GROUP']])for(const id of refs){
      const h=headings.get(id);
      assert.ok(h&&h.palaceId===palace&&h.exactSupportingIds.includes(star)&&h.kind===kind,'Cross-identity heading scope');
      assert.equal(id,`T1:${h.pdfPage1Based}:${h.line}:${h.section}`,'Heading coordinate identity');
      assert.match(h.lfHeadingSha256,/^[a-f0-9]{64}$/u,'Heading source hash');
    }
    headingCells.set(key,{file:HEADINGS,status:individual.length?'INDIVIDUAL_HEADING_LOCATED':'GROUP_ONLY',individualHeadingIds:individual,groupHeadingIds:group});
  }
  unique(compiledSourceUnits,'unitId','compiled source unit');
  assert.ok(compiledSourceUnits.every(r=>stars.has(r.starId)&&palaceIds.includes(r.palaceId)),'Compiled source identity mismatch');
  const cells = catalog.flatMap(({starId}) => palaceIds.map(palaceId => {
    const located = contextualClaims.filter(claim => claim.starIds.includes(starId) && claim.palaceIds.includes(palaceId));
    const units = supportingUnits.filter(record => record.publicContent.palace === palaceId && record.publicContent.starId === starId);
    return {starId, palaceId, sourceStatus: located.length ? 'LOCATED' : 'UNASSESSED',
      sourceClaimIds: located.map(claim => claim.id),
      privateCompiledUnitIds:compiledSourceUnits.filter(r=>r.starId===starId&&r.palaceId===palaceId).map(r=>r.unitId),
      headingDiscovery:headingCells.get(`${starId}:${palaceId}`)??{file:HEADINGS,status:'NO_EXPLICIT_ACCEPTED_HEADING_LOCATED_IN_THIS_EDITION',individualHeadingIds:[],groupHeadingIds:[]},
      canonicalUnitIds: units.map(record => record.definition.unitId),
      releasedUnitIds: units.filter(record => v3Items.get(record.starId).publication === 'released').map(record => record.definition.unitId),
      executionStatus: units.length ? 'REGISTERED_UNVERIFIED' : 'UNREGISTERED'};
  }));
  const released = rows.filter(row => row.general.publication === 'RELEASED').length;
  return {schema: 'b3.supporting-campaign-inventory/1', evaluationAsOf: EVALUATION_AS_OF,
    authority: 'ENGINEERING_INVENTORY_NOT_EDITORIAL_OR_SOURCE_AUTHENTICATION',
    scope: {general: 'Actual canonical packet, governed artifact and runtime projection', contextual: 'Structured canonical conditions plus original private source proposals for Khoc/Hu Tat Ach, Thien Khong cohosts and Tue/Cai/female Tuong Quan Menh and table-bound Luu Ha/Pha Toai Menh; not a survey of the complete classical corpus',
      placement: 'All79 successor evidence rows checked against pinned inputs; finite historical/written-rule categories and adopted profile decisions remain separate'},
    totals: {identities: catalog.length, canonical: canonical.size, generalReleased: released, generalWithheld: canonical.size - released, unregistered: catalog.length - canonical.size,
      generalRuntimeProjectedReleased: runtime.releasedStarIds().length, contextualPotentialCells: cells.length, contextualSourceLocatedCells: cells.filter(cell => cell.sourceClaimIds.length).length,
      contextualHeadingDiscovery:{individualCells:cells.filter(c=>c.headingDiscovery.status==='INDIVIDUAL_HEADING_LOCATED').length,groupOnlyCells:cells.filter(c=>c.headingDiscovery.status==='GROUP_ONLY').length,boundedHeadingAbsences:cells.filter(c=>c.headingDiscovery.status==='NO_EXPLICIT_ACCEPTED_HEADING_LOCATED_IN_THIS_EDITION').length},
      contextualAuthoredPrivateProposals: contextualClaims.filter(claim=>claim.scope==='PRIVATE_SOURCE_PROPOSAL_NOT_REGISTERED').length,
      contextualCompiledSourceUnits:compiledSourceUnits.length, contextualCanonicalUnits: supportingUnits.length, contextualReleasedUnits: cells.reduce((n,cell)=>n+cell.releasedUnitIds.length,0),
      contextualRuntimeAuthorized: 'NOT_EVALUATED', realChartHttpReact: 'NOT_EXECUTED_BY_INVENTORY'},
    limitations: ['A source-located general-library clause is not an implemented predicate or released contextual reading.',
      'Heading discovery is bounded to exact accepted names in one edition: group-only sections and heading absence imply neither individual meaning nor global absence.',
      'Physical branch tokens, Thân overlay, source-subject ambiguity, cohost and school dependencies remain distinct from functional-palace applicability.',
      'Prior triage blockers and placement rows are historical leads; later adopted decisions may supersede them (notably Lưu Hà).',
      'No source availability, rights clearance or editorial eligibility is inferred from a missing or present catalog row.',
      'Private-proposal scope/binding labels describe source-packet origins; current canonical registration is recorded separately in each cell canonicalUnitIds.',
      'A required calculation-table identity records a source-unit prerequisite, not evaluated applicability; no named Luu/Pha formation or D-2 option is activated.',
      'Private compiled unit IDs mean exact source/compiler validation only; they do not imply chart applicability, canonical publication or runtime authorization.',
      'Inventory execution performs no HTTP/React chart acceptance and no independent new placement verification.'],
    cellStatusDefinitions: {source: {LOCATED: 'LOCATED_STRUCTURED_SOURCE_CLAUSE', UNASSESSED: 'NOT_ASSESSED_BEYOND_BOUNDED_CANONICAL_AND_PRIVATE_SOURCE_PACKETS'},
      execution: {UNREGISTERED: {predicate: 'NO_REGISTERED_SUPPORTING_UNIT', runtimeAuthorization: 'NO_REGISTERED_SUPPORTING_UNIT', realChartHttpReact: 'NOT_EXECUTED_BY_INVENTORY'},
        REGISTERED_UNVERIFIED: {predicate: 'REQUIRES_EXECUTOR_VERIFICATION', runtimeAuthorization: 'NOT_EVALUATED_BY_INVENTORY', realChartHttpReact: 'NOT_EXECUTED_BY_INVENTORY'}}},
    rows, contextualClaims, cells, pins};
}

export const serializeCampaign = report => JSON.stringify(report, null, 2) + '\n';
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  assert.ok(args.length <= 1 && args.every(arg => ['--write', '--check'].includes(arg)), 'Use --write or --check');
  const report = buildSupportingCampaign(readCampaignInputs());
  const output = serializeCampaign(report), target = path.join(ROOT, DEST);
  if (args.includes('--write')) {fs.mkdirSync(path.dirname(target), {recursive: true}); fs.writeFileSync(target, output);}
  else if (args.includes('--check')) assert.equal(fs.readFileSync(target, 'utf8'), output, 'Campaign inventory is stale; inspect and regenerate explicitly');
  console.log(JSON.stringify(report.totals));
}

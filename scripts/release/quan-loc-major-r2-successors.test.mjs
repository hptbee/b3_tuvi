// Focused verification for the remediated & released Quan Lộc r2 same-ID major-star successor:
//   - P2:tu_vi:quan_loc:1 (J2:738 天府同權貴名利兩全 at Dần/Thân; MDC-P2SETS/1#P2-HAO,P2-KIAN,P2-KONG)
// P2:that_sat:quan_loc:1 stays honestly BLOCKED/WITHHELD under OD-D1D6-P2-01 Q1c NO_REFERENT on reciprocal J2:742 vu_khuc 陷宮 in W2.
// P2:tu_vi:quan_loc:1 is RELEASED on its carbon-high-editorial receipt and serves live via POST /api/released-interpretations/v3.
// Run: node --test scripts/release/quan-loc-major-r2-successors.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../../backend/src/app.js';
import { createPublishedP2Executor } from '../../backend/src/knowledge/v3Release/v3Execution.js';
import { createV3Interpreter, defaultV3Release, loadPublishedDomainAuthority } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
  EDITORIAL_FIELDS,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
  PUBLIC_RIGHTS_WORDING,
  QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS,
  QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS,
  tokenOf,
  validPublicContent,
  validPublicEditorial,
} from '../../backend/src/knowledge/v3Release/v3Content.js';
import { deriveQuanLocBatch1Records, V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS } from '../../backend/src/knowledge/v3Release/v3Inputs.js';
import { PROVENANCE_NOTE_VI, publicProvenance } from '../../backend/src/knowledge/stars/starContent.js';
import { normalizedChartOf } from '../../backend/src/routes/contextualRoutes.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const readLf = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replaceAll('\r\n', '\n');
const capability = loadPublishedDomainAuthority(ROOT);
const executeWithCap = createPublishedP2Executor(ROOT, { capability });
const executeClosed = createPublishedP2Executor(ROOT);
const records = deriveQuanLocBatch1Records((p) => readLf(p));

const tvPacket = JSON.parse(readLf('docs/engineering/release-preparation/quan-loc-tu-vi-r2-units/quan-loc-tu-vi-units-r2.json'));
const tvUnit = tvPacket.units[0];
const artifact = JSON.parse(readLf('backend/src/knowledge/v3Release/v3-release.v1.json'));
const ledger = JSON.parse(readLf('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));

const chartOf = (cast) => normalizedChartOf({ ...cast, name: '' });
const syntheticRecord = (id) => {
  const r = records.find((x) => x.definition.unitId === id);
  return {
    candidateId: tokenOf(id),
    publication: 'released',
    contentDigest: r.contentDigest,
    publicContent: r.publicContent,
    provenance: publicProvenance('UNRESOLVED'),
    servedUnder: structuredClone(r.editorialDefinition.servedUnder),
  };
};

test('governance & editorial guardrails: P2:tu_vi:quan_loc:1 is RELEASED on carbon-high-editorial receipt with zero Han chars, zero raw internal IDs, plain-Vietnamese SCOPE-1/HOST_ONLY/Hao/Không disclosures, and all 7 Quan Lộc batch-1 units are non-blocked', () => {
  assert.ok(capability, 'live Scope-004 combined authority capability is active');
  assert.deepEqual(QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS, []);
  const id = 'P2:tu_vi:quan_loc:1';
  assert.ok(QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS.includes(id), `${id} is non-blocked`);
  const reg = V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS.find((x) => x.unitId === id);
  assert.ok(reg, `${id} registered in V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS`);
  const rec = records.find((x) => x.definition.unitId === id);
  assert.equal(rec.contentDigest, reg.contentDigest);
  assert.equal(rec.definition.sourceAuthentication, 'UNRESOLVED');
  assert.equal(rec.definition.rights, 'UNRESOLVED');
  assert.equal(validPublicContent(rec.publicContent, id), true, `${id} validPublicContent`);
  assert.equal(validPublicEditorial(rec.editorialDefinition.editorial), true, `${id} validPublicEditorial`);
  assert.equal(rec.publicContent.sourceDisclosureVi, PROVENANCE_NOTE_VI);
  const allProse = [
    ...rec.publicContent.paragraphs,
    ...EDITORIAL_FIELDS.filter((f) => f !== 'paragraphs').map((f) => rec.editorialDefinition.editorial[f]),
  ].join('\n');
  assert.equal(/[\p{Script=Han}]/u.test(allProse), false, `${id} has 0 Han characters in public prose`);
  assert.equal(PRIVATE_PUBLIC_TEXT.test(allProse), false, `${id} has 0 private IDs`);
  assert.equal(/\b(?:MDC-[A-Z0-9/-]+|KONG-[AB]|HAO-[AB]|SCOPE-1|HOST_ONLY|EX-1|CO-1|CSI-D-[0-9]+)\b/u.test(allProse), false, `${id} has 0 raw internal tokens in public prose`);
  assert.equal(PUBLIC_MARKUP_CONTROL.test(allProse.replace(/[\t\n\r]/g, '')), false, `${id} has 0 markup control chars`);
  assert.equal(PUBLIC_RIGHTS_WORDING.test(allProse.normalize('NFC')), false, `${id} has 0 rights wording`);
  // Plain-Vietnamese disclosures (SCOPE-1, HOST_ONLY, HAO-B, KONG-B, Tử-Phá divergence) without paraphrasing unreleased opening outcomes
  assert.match(rec.publicContent.conditionVi, /câu mở đầu.*quy ước của dự án/u);
  assert.match(rec.publicContent.exclusionVi, /Tuần Không, Triệt Lộ hoặc Thiên Không/u);
  assert.match(rec.publicContent.exclusionVi, /chỉ tính riêng sao Đại Hao/u);
  assert.match(rec.publicContent.exclusionVi, /chỉ xét sao ở ngay chính cung Quan Lộc mà không tính đối cung/u);
  assert.equal(/phong hầu|phong bá|văn võ đều tốt/iu.test(rec.publicContent.sourceExplanationVi), false, 'unreleased opening-clause outcomes are not paraphrased');
  assert.deepEqual(rec.definition.lineage.cellDisputes.map((d) => d.id), ['CSI-D-053']);
  assert.match(rec.publicContent.relationNoticeVi, /Phá Quân/u);
  assert.deepEqual(rec.editorialDefinition.servedUnder.decisions, [
    'MDC-P2SETS/1#P2-HAO',
    'MDC-P2SETS/1#P2-KIAN',
    'MDC-P2SETS/1#P2-KONG',
  ]);
  // P2:tu_vi:quan_loc:1 is RELEASED on its verified carbon-high-editorial receipt
  const tvCand = artifact.candidates.find((c) => c.candidateId === tokenOf(id));
  assert.equal(tvCand?.publication, 'released', `${id} is released in v3-release.v1.json`);
  assert.equal(tvCand?.contentDigest, reg.contentDigest);
  assert.deepEqual(tvCand?.publicContent?.paragraphs, rec.publicContent.paragraphs);
  const tvEntry = ledger.entries.find((e) => e.starId === tokenOf(id));
  assert.equal(tvEntry?.contentDigest, reg.contentDigest);
  assert.equal(tvEntry?.aiVerification?.at(-1)?.decision, 'approved');
  assert.equal(tvEntry?.aiVerification?.at(-1)?.profileId, 'carbon-high-editorial');
  assert.equal(tvEntry?.aiVerification?.at(-1)?.reviewedDigest, reg.contentDigest);

  // All 7 Quan Lộc batch-1 units (including r2 successors for tu_vi:1, that_sat:1, thai_am:1, liem_trinh:1) are now RELEASED.
  for (const releasedId of ['P2:that_sat:quan_loc:1', 'P2:thai_am:quan_loc:1', 'P2:liem_trinh:quan_loc:1']) {
    const cand = artifact.candidates.find((c) => c.candidateId === tokenOf(releasedId));
    assert.equal(cand?.publication, 'released', `${releasedId} is released in v3-release.v1.json`);
    const entry = ledger.entries.find((e) => e.starId === tokenOf(releasedId));
    assert.equal(entry?.aiVerification?.at(-1)?.decision, 'approved', `${releasedId} has approved editorial verification`);
  }
});

test('P2:tu_vi:quan_loc:1 real ENGINE_CAST positive (Dần/Thân), excluded (J2:738/745), unresolved (HAO/opposite/CO-1), negative, and uncertain witnesses', () => {
  const id = 'P2:tu_vi:quan_loc:1';
  const expectedByRole = {
    positive_dan: 'APPLIES_UNDER_CONVENTION',
    positive_than: 'APPLIES_UNDER_CONVENTION',
    excluded_sisha_linh_tinh: 'EXCLUDED',
    excluded_kong_kiep_dia_kiep: 'EXCLUDED',
    unresolved_hao_tieu_hao: 'UNRESOLVED',
    unresolved_opposite_da_la: 'UNRESOLVED',
    unresolved_co1_loc_ton: 'UNRESOLVED',
    negative_host_only: 'DOES_NOT_APPLY',
    negative_cohost_opposite: 'DOES_NOT_APPLY',
    negative_host_absent: 'DOES_NOT_APPLY',
  };
  for (const w of tvUnit.witnesses) {
    if (w.role === 'uncertain') {
      assert.equal(executeWithCap(chartOf(w.cast), id, 'BOUNDARY_UNCERTAIN', { underDecision: true }), null);
      continue;
    }
    const res = executeWithCap(chartOf(w.cast), id, 'COMPUTED', { underDecision: true });
    assert.ok(res, w.role);
    assert.equal(res.result, expectedByRole[w.role], w.role);
    if (w.role.startsWith('positive_')) {
      assert.equal(res.domainContracts?.lifted, true, w.role);
      assert.deepEqual(res.domainContracts?.reasons, [], w.role);
      assert.deepEqual(res.domainContracts?.flags, [], w.role);
      assert.deepEqual(res.conventions, [], w.role);
      // Fail closed without capability
      assert.equal(executeClosed(chartOf(w.cast), id, 'COMPUTED', { underDecision: true }), null, `${w.role} fails closed`);
      const noCap = executeClosed(chartOf(w.cast), id, 'COMPUTED');
      assert.equal(noCap.result, 'UNRESOLVED', `${w.role} stays UNRESOLVED without decision lift`);
    }
  }
  // Remediated P2:liem_trinh:quan_loc:1 r2 successor executes cleanly on its positive_a witness under live capability.
  const lt1Packet = JSON.parse(readLf('docs/engineering/release-preparation/quan-loc-liem-trinh-1-r2-units/quan-loc-liem-trinh-1-units-r2.json'));
  const lt1Pos = lt1Packet.units[0].witnesses.find((w) => w.role === 'positive_a');
  const lt1Res = executeWithCap(chartOf(lt1Pos.cast), 'P2:liem_trinh:quan_loc:1', 'COMPUTED', { underDecision: true });
  assert.equal(lt1Res?.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(executeClosed(chartOf(lt1Pos.cast), 'P2:liem_trinh:quan_loc:1', 'COMPUTED', { underDecision: true }), null);
});

test('synthetic createV3Interpreter serves P2:tu_vi:quan_loc:1 ONLY on positive clean Dần/Thân charts with live Scope-004 capability, never without capability or on excluded/unresolved charts', () => {
  const sharedFactory = (actualRoot, { capability: cap }) => {
    assert.equal(actualRoot, ROOT);
    return cap ? executeWithCap : executeClosed;
  };
  const id = 'P2:tu_vi:quan_loc:1';
  const rec = syntheticRecord(id);
  const interpWithCap = createV3Interpreter([rec], { root: ROOT, executorFactory: sharedFactory, capability });
  const interpNoCap = createV3Interpreter([rec], { root: ROOT, executorFactory: sharedFactory, capability: null });
  const selection = { starId: tvUnit.starId, palaceId: 'quan_loc' };
  for (const role of ['positive_dan', 'positive_than']) {
    const cast = tvUnit.witnesses.find((w) => w.role === role).cast;
    const hit = interpWithCap.interpret(cast, selection);
    assert.equal(hit.availability, 'released', `${id} ${role}`);
    assert.equal(hit.interpretations.length, 1);
    assert.equal(hit.interpretations[0].applicability, 'APPLIES');
    const denied = interpNoCap.interpret(cast, selection);
    assert.notEqual(denied.availability, 'released', `${id} ${role} denied without capability`);
    assert.deepEqual(denied.interpretations, []);
  }
  for (const role of ['excluded_sisha_linh_tinh', 'excluded_kong_kiep_dia_kiep', 'unresolved_hao_tieu_hao', 'unresolved_opposite_da_la', 'unresolved_co1_loc_ton', 'negative_host_only']) {
    const cast = tvUnit.witnesses.find((w) => w.role === role).cast;
    const out = interpWithCap.interpret(cast, selection);
    assert.notEqual(out.availability, 'released', `${id} ${role} must not serve`);
    assert.deepEqual(out.interpretations, []);
  }
});

test('real live HTTP POST /api/released-interpretations/v3 serves RELEASED P2:tu_vi:quan_loc:1 on real ENGINE_CAST Dần/Thân charts and serves nothing on excluded/unresolved/negative/uncertain charts', async (t) => {
  const id = 'P2:tu_vi:quan_loc:1';
  const rec = records.find((x) => x.definition.unitId === id);
  const selection = { starId: 'tu_vi', palaceId: 'quan_loc' };
  const forbidden = /PRIVATE_BIRTH_SENTINEL|conditionTree|"op"|reviewedDigest|sourceRevision|reviewer|profileId|aiVerification|P2:|v3u-|docs\/|MDC-|KONG-|HAO-|SCOPE-1|HOST_ONLY|"year"|"month"|"day"|"hour"|"gender"|"chart"/u;

  const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const post = async (cast, sel = selection) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: { ...cast, name: 'PRIVATE_BIRTH_SENTINEL' }, selection: sel }),
    });
    assert.equal(res.headers.get('cache-control'), 'no-store');
    const text = await res.text();
    assert.doesNotMatch(text, forbidden);
    assert.equal(PUBLIC_RIGHTS_WORDING.test(text.normalize('NFC')), false);
    assert.equal(/[\p{Script=Han}]/u.test(text), false);
    return { res, dto: JSON.parse(text) };
  };

  for (const role of ['positive_dan', 'positive_than']) {
    const cast = tvUnit.witnesses.find((w) => w.role === role).cast;
    const palace = chartOf(cast).palaces.find((p) => p.functionId === 'quan_loc');
    assert.ok([3, 9].includes(palace.branchId), `${role}: Quan Lộc is Dần(3) or Thân(9)`);
    assert.ok(palace.stars.some((s) => s.starId === 'tu_vi') && palace.stars.some((s) => s.starId === 'thien_phu'), role);

    const { res, dto } = await post(cast);
    assert.equal(res.status, 200, role);
    assert.equal(dto.availability, 'released', role);
    assert.equal(dto.selection.starId, 'tu_vi');
    assert.equal(dto.selection.palaceId, 'quan_loc');
    assert.equal(dto.interpretations.length, 1, role);
    const [item] = dto.interpretations;
    assert.equal(item.starId, 'tu_vi');
    assert.equal(item.palace, 'quan_loc');
    assert.equal(item.polarity, 'favourable');
    assert.equal(item.applicability, 'APPLIES');
    assert.deepEqual(item.paragraphs, rec.publicContent.paragraphs);
    assert.equal(item.conditionVi, rec.publicContent.conditionVi);
    assert.equal(item.exclusionVi, rec.publicContent.exclusionVi);
    assert.equal(item.relationNoticeVi, rec.publicContent.relationNoticeVi);
    assert.equal(item.sourceDisclosureVi, PROVENANCE_NOTE_VI);
    assert.deepEqual(item.provenance, publicProvenance('unverified'));
  }

  for (const role of [
    'excluded_sisha_linh_tinh',
    'excluded_kong_kiep_dia_kiep',
    'unresolved_hao_tieu_hao',
    'unresolved_opposite_da_la',
    'unresolved_co1_loc_ton',
    'negative_host_only',
    'negative_cohost_opposite',
    'negative_host_absent',
    'uncertain',
  ]) {
    const cast = tvUnit.witnesses.find((w) => w.role === role).cast;
    const { res, dto } = await post(cast);
    assert.equal(res.status, 200, role);
    assert.notEqual(dto.availability, 'released', `${role} must not serve`);
    assert.deepEqual(dto.interpretations, [], `${role} serves zero interpretations`);
  }
});

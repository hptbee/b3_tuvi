import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

import {
  DEFAULT_PACKET_DIR,
  EXPECTED_SCHEMA,
  REPO_ROOT,
  REQUIRED_WORK_IDS,
  extractKnownSourceIds,
  validatePacket,
  validatePacketData,
} from './validate-vietnamese-source-provenance-v2.mjs';

function loadFixtures() {
  const packet = JSON.parse(
    readFileSync(resolve(REPO_ROOT, DEFAULT_PACKET_DIR, 'sources.json'), 'utf8')
  );
  const readmeText = readFileSync(resolve(REPO_ROOT, DEFAULT_PACKET_DIR, 'README.md'), 'utf8');
  const registry = JSON.parse(
    readFileSync(resolve(REPO_ROOT, 'docs/knowledge/sources.json'), 'utf8')
  );
  const knownSourceIds = extractKnownSourceIds(registry);
  return { packet, readmeText, knownSourceIds };
}

test('live vietnamese-source-provenance-v2 packet passes all checks', () => {
  const result = validatePacket();
  assert.equal(result.ok, true, `Unexpected validation errors: ${result.errors.join('; ')}`);
  assert.equal(result.summary.schema, EXPECTED_SCHEMA);
  assert.equal(result.summary.workCount, REQUIRED_WORK_IDS.length);
  assert.equal(result.summary.catalogVerifiedCount, 11);
  assert.equal(result.summary.unverifiedCount, 1);
  assert.equal(result.summary.existingSourceLinkedCount, 6);
  assert.ok(result.summary.catalogRecordCount >= 25);
});

test('rejects claiming verified rights or sourceAuthentication', () => {
  const { packet, readmeText, knownSourceIds } = loadFixtures();
  packet.governance.rights = 'PUBLIC_DOMAIN';
  packet.works[0].sourceAuthentication = 'AUTHENTICATED';

  const result = validatePacketData({ packet, knownSourceIds, repoRoot: REPO_ROOT, readmeText });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('governance.rights')));
  assert.ok(result.errors.some((e) => e.includes('sourceAuthentication')));
});

test('rejects unknown existingSourceId or duplicate workId', () => {
  const { packet, readmeText, knownSourceIds } = loadFixtures();
  packet.works[0].existingSourceId = 'nonexistent-source-id';
  packet.works[1].workId = packet.works[0].workId;

  const result = validatePacketData({ packet, knownSourceIds, repoRoot: REPO_ROOT, readmeText });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('nonexistent-source-id')));
  assert.ok(result.errors.some((e) => e.includes('Duplicate workId')));
});

test('rejects catalogRecordVerified vs catalogRecords mismatches', () => {
  const { packet, readmeText, knownSourceIds } = loadFixtures();
  const chieuDau = packet.works.find((w) => w.workId === 'chieu-dau-so-tu-vi-1932');
  chieuDau.catalogRecords = [];

  const buuDinh = packet.works.find((w) => w.workId === 'buu-dinh-ung-dung-and-chiet-trung');
  buuDinh.catalogRecordVerified = true;

  const result = validatePacketData({ packet, knownSourceIds, repoRoot: REPO_ROOT, readmeText });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('chieu-dau-so-tu-vi-1932')));
  assert.ok(result.errors.some((e) => e.includes('buu-dinh-ung-dung-and-chiet-trung')));
});

test('rejects personal uploader PII, email leakage, and oversized text blocks', () => {
  const { packet, readmeText, knownSourceIds } = loadFixtures();
  packet.works[0].catalogRecords[0].uploader = 'example-user@example.org';
  packet.works[2].editionDiscrepancies.push('x'.repeat(2100));

  const result = validatePacketData({ packet, knownSourceIds, repoRoot: REPO_ROOT, readmeText });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('personal uploader fields')));
  assert.ok(result.errors.some((e) => e.includes('Email PII pattern')));
  assert.ok(result.errors.some((e) => e.includes('copyright text guard')));
});

test('rejects tampered baseline hash and Tinh Dien authorship regression', () => {
  const { packet, readmeText, knownSourceIds } = loadFixtures();
  packet.baseline.sourcesJsonLfSha256 = '0'.repeat(64);
  const tinhDien = packet.works.find((w) => w.workId === 'vu-tai-luc-tinh-dien');
  tinhDien.author = 'Nguyễn Phát Lộc';

  const result = validatePacketData({ packet, knownSourceIds, repoRoot: REPO_ROOT, readmeText });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes('Baseline LF SHA-256 mismatch')));
  assert.ok(result.errors.some((e) => e.includes('vu-tai-luc-tinh-dien must attribute')));
});

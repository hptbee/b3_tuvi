import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

const WAVE26_VERIFIERS = Object.freeze([
  {
    name: 'PR #1057 — Trung Chau 60 Tinh He & VCD/D5',
    script: 'docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/build-and-verify.mjs',
  },
  {
    name: 'PR #1060 — Formation Lifecycle & FD-P3-28 / Next Cohorts',
    script: 'docs/engineering/research-wave26/formation-lifecycle-and-pilots/build-and-verify.mjs',
  },
  {
    name: 'PR #1058 — Tu Hoa, Phi Tinh & Lai Nhan Cung',
    script: 'docs/engineering/research-wave26/tuhoa-phitinh-lainhan/build-and-verify.mjs',
  },
  {
    name: 'PR #1059 — Temporal Multi-Plate Overlay & D7 Package',
    script: 'docs/engineering/research-wave26/temporal-multiplate-engine/build-and-verify.mjs',
  },
  {
    name: 'PR #1061 — Controlled Synthesis, Golden Corpus & Handoffs',
    script: 'docs/engineering/research-wave26/controlled-synthesis-and-handoffs/build-and-verify.mjs',
  },
]);

describe('Wave 26 Phase 2 Deterministic Verifiers (--check)', () => {
  for (const entry of WAVE26_VERIFIERS) {
    it(`verifies ${entry.name}`, () => {
      const out = execFileSync(process.execPath, ['--v8-pool-size=1', entry.script, '--check'], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      });
      const trimmed = out.trim();
      assert.ok(trimmed.length > 0, `${entry.script} produced empty output`);
      if (trimmed.startsWith('{')) {
        const parsed = JSON.parse(trimmed);
        assert.equal(parsed.ok === true || parsed.passed === true, true, `${entry.script} reported non-ok status`);
      } else {
        assert.match(trimmed, /\bPASS\b/, `${entry.script} output missing PASS marker`);
      }
    });
  }
});

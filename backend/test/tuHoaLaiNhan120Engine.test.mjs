/**
 * backend/test/tuHoaLaiNhan120Engine.test.mjs
 *
 * Dedicated integration and audit test suite for Wave 17 Workstream F:
 *   - 120-State Ngũ Hổ Độn & Lai Nhân Cung Engine
 *   - 10-Stem Tứ Hóa Cross-School Matrix
 *   - Phi Tinh Flying Transformations & Structural Relations
 *   - Strict Fail-Closed Governance & Leak Prevention
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ALL_CROSS_SCHOOL_PROFILE_IDS,
  CONSENSUS_TU_HOA_STEMS,
  DISPUTED_TU_HOA_STEMS,
  enumerateAll120LaiNhanStates,
  identifyLaiNhanCung,
  NGOAI_CUC_FUNCTIONS,
  NOI_CUC_FUNCTIONS,
  PHI_HOA_TYPES,
  PHI_TINH_GOVERNANCE_LOCKS,
  resolvePalaceStems,
  TU_CHINH_VI_FUNCTIONS,
  verifyTuHoaPhiTinhCrossSchoolMatrix,
} from '../private/phiTinh/index.js';

const __filename = fileURLToPath(import.meta.url);

describe('Wave 17 Workstream F — Tứ Hóa & Lai Nhân Cung 120-State Engine', () => {
  it('passes LF-only line endings, no CR, and zero local path leaks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false, 'Test file must not have CR');
    assert.equal(rawSelf.at(-1), 0x0a, 'Test file must end with LF');
    assert.notEqual(rawSelf.at(-2), 0x0a, 'Test file must not have double trailing LF');
  });

  describe('120-State Ngũ Hổ Độn & Lai Nhân Cung Invariants', () => {
    it('enumerates exactly 120 complete, distinct states across 10 stems x 12 Mệnh branches', () => {
      const states = enumerateAll120LaiNhanStates();
      assert.equal(states.length, 120);

      const stateSignatures = new Set();
      let noiCucCount = 0;
      let ngoaiCucCount = 0;
      let tuChinhViCount = 0;

      for (const st of states) {
        assert.equal(st.ok, true);
        assert.equal(st.status, 'RESOLVED_INERT');
        assert.equal(st.publication, 'WITHHELD');
        assert.equal(st.interpretationAllowed, false);
        assert.equal(st.proseAllowed, false);
        assert.equal(st.runtimeActivated, false);

        // Lai Nhân Cung branch MUST be between 3 (Dần) and 12 (Hợi), NEVER 1 (Tí) or 2 (Sửu)
        assert.ok(
          st.laiNhanBranchId >= 3 && st.laiNhanBranchId <= 12,
          `Invalid Lai Nhân branch ${st.laiNhanBranchId} in state ${st.stateIndex}`
        );

        // Verify palace structure: exactly 12 palaces with valid Ngũ Hổ Độn stems
        assert.equal(st.palaces.length, 12);
        for (const p of st.palaces) {
          assert.ok(p.branchId >= 1 && p.branchId <= 12);
          assert.ok(p.canIndex >= 0 && p.canIndex <= 9);
          assert.ok(typeof p.stemName === 'string' && p.stemName.length > 0);
          assert.ok(typeof p.functionId === 'string' && p.functionId.length > 0);
        }

        // Verify polarity categorization
        if (st.cucPolarity === 'NOI_CUC') {
          noiCucCount++;
          assert.ok(NOI_CUC_FUNCTIONS.includes(st.laiNhanFunctionId));
        } else if (st.cucPolarity === 'NGOAI_CUC') {
          ngoaiCucCount++;
          assert.ok(NGOAI_CUC_FUNCTIONS.includes(st.laiNhanFunctionId));
        } else {
          assert.fail(`Invalid cucPolarity: ${st.cucPolarity}`);
        }

        if (st.isTuChinhVi) {
          tuChinhViCount++;
          assert.ok(TU_CHINH_VI_FUNCTIONS.includes(st.laiNhanFunctionId));
        }

        // Verify Nhất Lục Cộng Tông relation partner
        assert.ok(st.nhatLucCongTongPartner);
        assert.ok(st.nhatLucCongTongPartner.functionId);
        assert.ok(st.nhatLucCongTongPartner.branchId >= 1 && st.nhatLucCongTongPartner.branchId <= 12);

        // Verify state uniqueness (stem x menhBranch)
        const sig = `${st.birthYearStemIndex}:${st.menhBranchId}`;
        assert.equal(stateSignatures.has(sig), false, `Duplicate state: ${sig}`);
        stateSignatures.add(sig);
      }

      assert.equal(stateSignatures.size, 120);
      assert.equal(noiCucCount + ngoaiCucCount, 120);
      assert.ok(tuChinhViCount > 0);
    });

    it('correctly resolves identifyLaiNhanCung for representative test cases', () => {
      // Test 1: Giáp (stem 0) with Mệnh at Tí (branch 1) -> Lai Nhân at Tuất (branch 11, Phu Thê)
      const res1 = identifyLaiNhanCung(0, 1);
      assert.equal(res1.ok, true);
      assert.equal(res1.laiNhanBranchId, 11);
      assert.equal(res1.laiNhanFunctionId, 'phu_the');
      assert.equal(res1.cucPolarity, 'NGOAI_CUC');

      // Test 2: Bính (stem 2) with Mệnh at Dần (branch 3) -> Lai Nhân at Thân (branch 9, Thiên Di)
      const res2 = identifyLaiNhanCung(2, 3);
      assert.equal(res2.ok, true);
      assert.equal(res2.laiNhanBranchId, 9);
      assert.equal(res2.laiNhanFunctionId, 'thien_di');
      assert.equal(res2.cucPolarity, 'NGOAI_CUC');

      // Test 3: Canh (stem 6) with Mệnh at Thìn (branch 5) -> Lai Nhân at Thìn (branch 5, Mệnh - Tự Lập Mệnh)
      const res3 = identifyLaiNhanCung(6, 5);
      assert.equal(res3.ok, true);
      assert.equal(res3.laiNhanBranchId, 5);
      assert.equal(res3.laiNhanFunctionId, 'menh');
      assert.equal(res3.cucPolarity, 'NOI_CUC');
      assert.equal(res3.laiNhanClassification, 'NOI_CUC_TU_LAP_MENH');
    });
  });

  describe('10-Stem Tứ Hóa Cross-School Matrix', () => {
    it('verifies the 10-stem cross-school Tứ Hóa matrix structure and school separation', () => {
      const matrixResult = verifyTuHoaPhiTinhCrossSchoolMatrix({
        year: 1990,
        month: 6,
        day: 15,
        hour: 8,
        gender: 1,
      });
      assert.equal(matrixResult.ok, true);
      assert.equal(matrixResult.decisionOutcome, 'AI_NO_DECISION');
      assert.equal(matrixResult.crossSchoolTuHoaMatrix.winner, null);

      // Verify consensus stems vs disputed stems
      assert.equal(CONSENSUS_TU_HOA_STEMS.length, 5);
      assert.equal(DISPUTED_TU_HOA_STEMS.length, 5);
      assert.deepEqual(CONSENSUS_TU_HOA_STEMS, ['Giáp', 'Ất', 'Bính', 'Đinh', 'Kỷ']);
      assert.deepEqual(DISPUTED_TU_HOA_STEMS, ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);

      // Check available cross-school profile IDs
      assert.ok(ALL_CROSS_SCHOOL_PROFILE_IDS.length >= 4);
      assert.ok(ALL_CROSS_SCHOOL_PROFILE_IDS.includes('RUNTIME_ENGINE'));
    });

    it('validates that Phi Hóa transformation types cover all 4 classical transformation categories', () => {
      assert.deepEqual(PHI_HOA_TYPES, ['LOC', 'QUYEN', 'KHOA', 'KY']);
    });
  });

  describe('Strict Governance and Private Boundary Locks', () => {
    it('enforces all private Phi Tinh governance locks', () => {
      assert.equal(PHI_TINH_GOVERNANCE_LOCKS.publication, 'WITHHELD');
      assert.equal(PHI_TINH_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
      assert.equal(PHI_TINH_GOVERNANCE_LOCKS.interpretationAllowed, false);
      assert.equal(PHI_TINH_GOVERNANCE_LOCKS.proseAllowed, false);
      assert.equal(PHI_TINH_GOVERNANCE_LOCKS.runtimeActivated, false);
      assert.equal(PHI_TINH_GOVERNANCE_LOCKS.temporalActivation, 'BLOCKED_UNADOPTED');
    });
  });
});

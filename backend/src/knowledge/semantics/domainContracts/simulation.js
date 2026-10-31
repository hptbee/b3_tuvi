// TEST / REPORT ONLY. Simulated adoption of the M3 domain contracts, labelled SIMULATED_ADOPTION_TEST_ONLY.
//
// Imported ONLY by tests and backend/scripts/*.mjs. No production module (and no index.js re-export) may import this file.
// It reads nothing from disk, writes nothing, creates no adoption record, and the capability it returns never reports
// adopted:true. Every evaluation output made under it carries authorityMode 'SIMULATED_ADOPTION_TEST_ONLY', adopted:false,
// simulated:true. profileApproval simulates the R6 approval of the w2-iztro-juan2 profile as a SEPARATE, separately labelled tier:
//   false                   the real (unapproved) profile: every brightness leaf is PROFILE_NOT_APPROVED, exactly as production would be
//   true                    approved, covering INF-W2-FOLD-01
//   'WITHOUT_FOLD_COVERAGE' approved but not covering the fold (exercises FOLD_NOT_APPROVED)
import { __claimSimulationMinter } from './authority.js';
const mintSimulated = __claimSimulationMinter(); // one-shot: the minter is not exported by authority.js
import { ALL_DECISION_KEYS, AUTHORITY_MODES, D1_PROFILE_PIN } from './contracts.js';
import { loadSourceProfiles } from '../sourceBrightness/sourceBrightness.js';
import { profileContentSha256 } from '../brightnessProfiles.js';

export const SIMULATED_LABEL = AUTHORITY_MODES.SIMULATED;
const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };

/** The source profile set with w2-iztro-juan2 carrying a SYNTHETIC approval (in memory only). */
export function simulatedApprovedProfiles(covers) {
    const all = loadSourceProfiles();
    const copy = structuredClone(all[D1_PROFILE_PIN.profileId]);
    copy.approval = { status: 'approved', ref: 'SIMULATED_ADOPTION_TEST_ONLY', decisionRef: 'Q-BR-99', reviewers: ['simulated-reviewer-a', 'simulated-reviewer-b'],
        version: copy.version, contentSha256: profileContentSha256(copy), covers: covers ? [D1_PROFILE_PIN.foldInferenceId] : [], note: 'SIMULATED_ADOPTION_TEST_ONLY: not an approval record' };
    return deepFreeze({ ...all, [D1_PROFILE_PIN.profileId]: copy });
}

/** decisions: array of decision keys ('MDC-D8/1#D8-REG', ...); default all active decisions of M3-DFR/1 (D8-REG, D8-L-AGREE/2, D1, DN-COMBINED, D6, L-10, D3-HUA-AGREE, D8A-SOLO). */
export function createSimulatedAdoption({ decisions = ALL_DECISION_KEYS, profileApproval = false } = {}) {
    const d1Profiles = profileApproval === false ? null : simulatedApprovedProfiles(profileApproval === true);
    return mintSimulated({ label: SIMULATED_LABEL, decisions: [...decisions], profileApproval, d1Profiles });
}

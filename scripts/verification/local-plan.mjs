// Fixed, read-only command catalog. Backend semantic suites are executed once by its canonical registry.
import { unitTests, integrationTests } from '../../backend/scripts/runTests.mjs';
export const GROUPS = Object.freeze(['tooling', 'integrity', 'backend', 'frontend', 'release']);
export const BACKEND_REGISTRY = Object.freeze([...unitTests, ...integrationTests]);
export function backendAreas(file) {
    const areas = ['Backend'];
    if (/Wave1/.test(file)) areas.push('M3 Wave 1');
    if (/Wave2/.test(file)) areas.push('M3 Wave 2');
    if (/crossWave|CrossWave/.test(file)) areas.push('M3 cross-wave');
    if (/domainContract|DomainBoundary/.test(file)) areas.push('M3 domain runtime');
    if (/formationsV3|m5P3|independentCrossModuleTrust/.test(file)) areas.push('M5');
    if (/m6Evidence|m6Successor/i.test(file)) areas.push('M6');
    if (/unifiedEvidence|finalUnified/i.test(file)) areas.push('Unified Evidence');
    if (/t01ContractVerification|temporal/.test(file)) areas.push('M7');
    return areas;
}
const backendPackages = ['ajv','cors','dotenv','express','tuvi-project-root'].map(p => `backend/node_modules/${p}/package.json`);
const frontendPackages = ['react','react-dom','react-router-dom','@fontsource-variable/lora','@fontsource/be-vietnam-pro','tuvi-project-root'].map(p => `frontend/node_modules/${p}/package.json`);
export function buildPlan(npmCli, jobs = 2) {
    const node = (id, group, area, args, extra = {}) => ({ id, group, areas: [area], command: process.execPath, args: args[0] === '--test' ? ['--test', `--test-concurrency=${jobs}`, ...args.slice(1)] : args, cwd: '.', ...extra });
    const npm = (id, group, area, dir, script, args = [], extra = {}) => node(id, group, area, [npmCli, '--prefix', dir, 'run', script, ...(args.length ? ['--', ...args] : [])], { requiresNpm: true, ...(dir === 'backend' ? { backend: true, dependencies: [...backendPackages, 'backend/node_modules/c8/package.json'] } : {}), ...extra });
    return [
        node('tooling-tests', 'tooling', 'Tooling', ['--test', 'scripts/verification/local-gate.test.mjs', 'scripts/verification/eol-integrity.test.mjs', 'scripts/verification/security-contract-probe.test.mjs', 'backend/scripts/testExecutionEvidence.test.mjs']),
        node('eol-evidence', 'integrity', 'Research Integrity', ['scripts/verification/eol-audit.mjs'], { eolAudit: true }),
        node('research-validation', 'integrity', 'Research Integrity', ['scripts/research/validate-research.mjs'], { baselineKind: 'research', trustedBase: true }),
        node('freeze-check', 'integrity', 'Freeze Integrity', ['scripts/research/freeze-research.mjs', '--check'], { baselineKind: 'freeze', trustedBase: true }),
        node('research-regressions', 'integrity', 'Research Integrity', ['--test', 'scripts/research/validate-research.test.mjs', 'scripts/research/audit-integrity.test.mjs', 'scripts/research/wave2-integrity.test.mjs', 'scripts/research/freeze-eol-correction.test.mjs']),
        node('citation-regressions', 'integrity', 'Research Integrity', ['--test', 'scripts/research/citation-remediation/planner.test.mjs', 'scripts/research/citation-remediation/plan.integration.test.mjs']),
        node('review-workbench-tests', 'integrity', 'Research Integrity', ['--test', 'scripts/review/generate-star-review.test.mjs']),
        node('docs-link-tests', 'integrity', 'Documentation', ['scripts/check-doc-links.test.mjs']),
        node('docs-links', 'integrity', 'Documentation', ['scripts/check-doc-links.mjs']),
        node('wave1-registration', 'backend', 'M3 Wave 1', ['backend/scripts/registerWave1.mjs', '--check'], { dependencies: ['backend/node_modules/ajv/package.json'] }),
        node('wave2-registration', 'backend', 'M3 Wave 2', ['backend/scripts/registerWave2.mjs', '--check'], { dependencies: ['backend/node_modules/ajv/package.json'] }),
        node('existing-reconciliation', 'backend', 'M3 Wave 2', ['backend/scripts/verifyWave2Reconciliation.mjs'], { reconciliation: true, dependencies: ['backend/node_modules/ajv/package.json'] }),
        npm('backend-ci', 'backend', 'Backend', 'backend', 'test:ci'),
        npm('frontend-components', 'frontend', 'Frontend', 'frontend', 'test:ci', [`--maxWorkers=${jobs}`, '--minWorkers=1'], { dependencies: [...backendPackages, ...frontendPackages, 'frontend/node_modules/vitest/package.json','frontend/node_modules/@vitest/coverage-v8/package.json','frontend/node_modules/jsdom/package.json'] }),
        npm('frontend-lint', 'frontend', 'Frontend', 'frontend', 'lint', [], { dependencies: ['eslint','@eslint/js','eslint-plugin-react-hooks','eslint-plugin-react-refresh','globals'].map(p => `frontend/node_modules/${p}/package.json`) }),
        npm('frontend-build', 'frontend', 'Frontend', 'frontend', 'build', [], { dependencies: [...frontendPackages, 'frontend/node_modules/vite/package.json','frontend/node_modules/@vitejs/plugin-react/package.json'] }),
        node('ledger-tests', 'release', 'Release', ['--test', 'scripts/release/check-star-ledger.test.mjs', 'scripts/release/ai-review-tools.test.mjs']),
        node('ledger-check', 'release', 'Release', ['scripts/release/check-star-ledger.mjs'], { trustedBase: true }),
        node('attestation-tests', 'release', 'M1', ['--test', 'scripts/release/validate-attestation.test.mjs', 'scripts/release/validate-attestation-enforce.test.mjs', 'scripts/release/validate-attestation-compat.test.mjs', 'scripts/release/validate-attestation-governance.test.mjs']),
        node('attestation-enforcement', 'release', 'M1', ['scripts/release/validate-attestation-enforce.mjs'], { trustedBase: true }),
        node('star-release-check', 'release', 'Release', ['backend/scripts/buildStarRelease.mjs', '--check']),
        node('contextual-release-check', 'release', 'Release', ['backend/scripts/buildContextualRelease.mjs', '--check']),
        node('v3-release-check', 'release', 'Release', ['backend/scripts/buildV3Release.mjs', '--check'], { dependencies: ['backend/node_modules/ajv/package.json'] }),
    ];
}

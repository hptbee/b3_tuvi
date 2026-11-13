// Real AUTHORITY_V2 records against the real repository history. The candidate base is this checkout's own HEAD, accepted only
// inside a private shared clone whose refs/remotes/origin/main is set to HEAD for the test. That proves the records are valid
// once they are on accepted main; it does NOT activate anything: real activation needs these commits on actual origin/main,
// and v3Runtime.js does not load the v2 lane.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { activeDecisionsV2 } from '../src/knowledge/semantics/domainContracts/authorityV2.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const EXPECTED = ['MDC-D1-D6/1#D1', 'MDC-D1-D6/1#DN-COMBINED', 'MDC-D3/1#L-10',
    ...['P2-HAO', 'P2-J2-604', 'P2-JI', 'P2-KIAN', 'P2-KONG', 'P2-RECIPROCAL', 'P2-SHA', 'P2-SISHA', 'P2-XIANGSHENG-ZHI'].map(d => `MDC-P2SETS/1#${d}`)].sort();
const SCOPED = ['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1'];

function candidate(t) {
    const head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const dir = mkdtempSync(join(tmpdir(), 'b3-v2-records-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
    execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', root, dir], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'update-ref', 'refs/remotes/origin/main', head], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'checkout', '-q', '--detach', head], { stdio: 'pipe' });
    return { dir, head };
}

test('v2 records at this HEAD as a candidate accepted base activate exactly the scoped decisions; v1 stays invalid, so no ambiguity', t => {
    const { dir, head } = candidate(t);
    const v1 = loadDomainContractAuthority(root, Date.now(), { trustedBase: makeTrustedBase({ repoRoot: dir, revision: head }) });
    for (const id of SCOPED) {
        assert.equal(v1.report.contracts[id].adopted, false, id);
        assert(v1.report.contracts[id].problems.some(p => p.code === 'ADOPTION_HISTORY_INVALID'), id);
    }
    assert.equal([...activeDecisions(v1.capability)].some(k => SCOPED.some(id => k.startsWith(`${id}#`))), false);
    const r = loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: makeTrustedBaseV2({ repoRoot: dir, revision: head }), v1Capability: v1.capability });
    for (const id of SCOPED) assert.deepEqual(r.report.contracts[id].problems, [], id);
    assert.deepEqual([...activeDecisionsV2(r.capability)].sort(), EXPECTED);
    assert.deepEqual(r.report.decisions, EXPECTED);
    assert.equal(EXPECTED.includes('MDC-D1-D6/1#D6'), false, 'D6 (S3) was not selected in v1 and is not re-selected');
});

test('the real repository refuses the v2 records until they are on actual origin/main', () => {
    const accepted = execFileSync('git', ['-C', root, 'rev-parse', 'refs/remotes/origin/main'], { encoding: 'utf8' }).trim();
    let base = null;
    try { base = makeTrustedBaseV2({ repoRoot: root, revision: accepted }); } catch { base = null; }
    const v1 = loadDomainContractAuthority(root, Date.now()).capability;
    const r = loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: base, v1Capability: v1 });
    assert.deepEqual([...activeDecisionsV2(r.capability)], []);
});

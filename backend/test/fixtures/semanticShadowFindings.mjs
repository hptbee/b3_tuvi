// Explicit read-only desired-contract diagnostics. These are NOT green
// regressions for unsafe behavior. Exit 1 means a desired contract failed.
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadScenarios, runClaimDiagnostics } from '../../src/knowledge/semantics/diagnostics.js';
import { loadBrightnessProfiles, lookupBrightness, profileContentSha256 } from '../../src/knowledge/semantics/brightnessProfiles.js';
import { validateRelationDeclaration, diagnoseCoFiring } from '../../src/knowledge/semantics/contradictionDiagnostics.js';

const deepInputProbe = () => {
    const scenarios = loadScenarios(), id = Object.keys(scenarios)[0];
    const doc = structuredClone(scenarios[id]);
    // Construct a valid acyclic JSON text without asking JSON.stringify to
    // recurse through the deep tree; JSON.parse materializes the actual input.
    doc.readings[0].condition = JSON.parse('{"op":"not","item":'.repeat(10000)
        + '{"op":"host_stars","target":"menh","stars":["tu_vi"],"mode":"includes"}' + '}'.repeat(10000));
    const result = runClaimDiagnostics(id, {}, { enabled: true, scenarios: { [id]: doc } });
    return { ok: result.ok === false || result.records.every(r => r.hypotheticalApplicability === 'UNRESOLVED'),
        actual: { ok: result.ok, errors: result.errors, firstRecord: result.records[0]?.hypotheticalApplicability ?? null } };
};

function boundedDeepInputProbe() {
    const env = { ...process.env };
    delete env.NODE_OPTIONS; delete env.NODE_V8_COVERAGE; delete env.B3_VERIFICATION_MUTATION;
    const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--deep-input-probe'],
        { encoding: 'utf8', timeout: 5000, maxBuffer: 1024 * 1024, env });
    if (child.error || child.signal || child.status !== 0) return { ok: false, incomplete: true,
        actual: { status: child.status, error: child.error?.code ?? null, signal: child.signal, stderr: child.stderr } };
    try { return JSON.parse(child.stdout); }
    catch { return { ok: false, incomplete: true, actual: 'deep-input child returned no parseable result' }; }
}

export function semanticShadowFindings() {
    const findings = [];
    const runProbe = (id, input, expected, inputClass, probe) => {
        try {
            const { ok, actual, incomplete } = probe();
            findings.push({ id, input, inputClass, expected, actual, outcome: incomplete ? 'INCOMPLETE' : ok ? 'PASS' : 'FAIL' });
        } catch (e) {
            findings.push({ id, input, inputClass, expected, actual: `${e.name}: ${e.message}`, outcome: 'FAIL' });
        }
    };
    runProbe('SHADOW-D01', 'One otherwise-valid loaded scenario; readings[0].condition is 10,000 nested {op:not,item} nodes',
        'Bounded structured rejection or UNRESOLVED; no unbounded validator recursion',
        'JSON-representable acyclic data; explicit isolated child with 5000 ms timeout', boundedDeepInputProbe);

    const profiles = loadBrightnessProfiles(), rt = structuredClone(profiles['rt-engine-convention']);
    rt.approval = { status: 'approved', ref: 'SYNTHETIC_NOT_A_REAL_DECISION', decisionRef: 'Q-BR-99',
        reviewers: ['A', 'B'], covers: [], version: rt.version, contentSha256: profileContentSha256(rt) };
    runProbe('SHADOW-D02', 'Caller-supplied rt profile with enumerable throwing approval.reviewers getter',
        'Reject malformed approval/profile without invoking accessor; no throw', 'JavaScript caller object; accessor is not JSON-representable', () => {
            const p = structuredClone(rt);
            let reads = 0;
            Object.defineProperty(p.approval, 'reviewers', { enumerable: true, get() { reads++; throw Error('approval getter executed'); } });
            const result = lookupBrightness({ profileId: p.profileId, starId: 'tu_vi', branch: 1 }, { profiles: { [p.profileId]: p } });
            return { ok: reads === 0 && result.status === 'UNRESOLVED', actual: { reads, result } };
        });
    runProbe('SHADOW-D03', "Synthetic approved relation/profile with reviewers=['ONLY-ONE']; reviewers.length=2 (a sparse hole, not JSON null)",
        'Sparse reviewers cannot satisfy the two-distinct-reviewer approval contract; relation has no active effect and brightness remains UNRESOLVED',
        'JavaScript sparse hole; JSON round-trip converts hole to null, which must remain a rejecting control', () => {
            const reviewers = ['ONLY-ONE']; reviewers.length = 2;
            const declaration = { version: 'claim-relation/v1', id: 'synthetic-sparse-reviewers', claims: ['a', 'b'],
                state: 'APPROVED_CONTRADICTION', sourceProfile: 'synthetic-profile', evidenceRefs: ['synthetic-only'], activation: 'approved',
                approval: { decisionRef: 'D-01', reviewers, evidenceTuple: [1984, 1, 15, 0, 1] } };
            const validation = validateRelationDeclaration(declaration, { knownClaimIds: ['a', 'b'] });
            let effects = [];
            if (validation.ok) effects = diagnoseCoFiring([{ claimId: 'a', palace: 'menh' }, { claimId: 'b', palace: 'menh' }], [declaration],
                { knownClaimIds: ['a', 'b'], claims: [{ claimId: 'a', sourceProfile: 'synthetic-profile' }, { claimId: 'b', sourceProfile: 'synthetic-profile' }] });
            const p = structuredClone(rt); p.approval.reviewers = reviewers;
            const brightness = lookupBrightness({ profileId: p.profileId, starId: 'tu_vi', branch: 1 }, { profiles: { [p.profileId]: p } });
            const jsonDeclaration = JSON.parse(JSON.stringify(declaration));
            const jsonProfile = JSON.parse(JSON.stringify(p));
            const jsonControl = { validation: validateRelationDeclaration(jsonDeclaration, { knownClaimIds: ['a', 'b'] }),
                brightness: lookupBrightness({ profileId: p.profileId, starId: 'tu_vi', branch: 1 }, { profiles: { [p.profileId]: jsonProfile } }) };
            return { ok: !validation.ok && brightness.status === 'UNRESOLVED'
                && !jsonControl.validation.ok && jsonControl.brightness.status === 'UNRESOLVED',
            actual: { validation, effects, brightness, jsonNullControl: jsonControl } };
        });
    return { scope: 'synthetic malformed internal API inputs; no public exploit demonstrated, no source decision', findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    if (process.argv[2] === '--deep-input-probe') {
        let result;
        try { result = deepInputProbe(); }
        catch (e) { result = { ok: false, actual: `${e.name}: ${e.message}` }; }
        console.log(JSON.stringify(result));
    } else {
        const result = semanticShadowFindings();
        console.log(JSON.stringify(result, null, 2));
        if (result.findings.some(f => f.outcome !== 'PASS')) process.exitCode = 1;
    }
}

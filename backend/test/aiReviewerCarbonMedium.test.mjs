// OD-REV-CARBON-01: Gemini 4 Carbon (Medium) (provider: google) replacing Claude Fable Low as escalation reviewer.
// Every profile, report and decision here is an in-memory TEST FIXTURE over the synthetic supporting packet.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
    REASONS, RECORDED_DELEGATIONS, REVIEWER_MODEL_POLICY,
    OD_P2_02_MODEL_POLICY, OD_REV_FABLE52_01_MODEL_POLICY, OD_REV_CARBON_01_MODEL_POLICY, OD_REV_DEFAULT_AGY_01_MODEL_POLICY,
    readAiReviewers, registrationProblem, modelPolicyProblem, supportingAiReleaseEvaluator
} from '../src/knowledge/stars/aiReleasePolicy.js';
import { LIBRARIES } from '../scripts/buildStarRelease.mjs';
import { packetText as supportingPacketText } from './fixtures/supportingStarFixtures.mjs';
import { aiFixtureTexts, aiReviewersText, DELEGATED_PROFILE, withRegistration } from './fixtures/aiReleaseFixtures.mjs';

const SUP = LIBRARIES.supportingStarsV1;
const PACKET = supportingPacketText();
const STAR = 'da_la';
const REGISTERED_AT = '2026-11-17T17:20:00Z';
const REVIEWED_AT = '2026-11-17T17:21:00Z';
const NOW = Date.parse('2026-11-17T17:30:00Z');
const CARBON_MEDIUM = Object.freeze({
    ...DELEGATED_PROFILE,
    profileId: 'fixture-carbon-medium-escalation',
    provider: 'google',
    model: 'gemini-4-carbon-medium',
    tier: 'escalation',
    registration: Object.freeze({
        basis: 'OWNER_DELEGATION',
        decisionId: 'OD-REV-CARBON-01',
        registeredBy: Object.freeze({
            kind: 'ai-agent',
            agent: 'antigravity-argon',
            model: 'gemini-pro-orchestrator-argon'
        }),
        registeredAt: REGISTERED_AT
    })
});
const authorization = (profile) => readAiReviewers(aiReviewersText([profile]), new Map(), NOW).value.get(profile.profileId);
/** Release reasons of STAR when `profile` (registered) records one review of the current digest. */
const reasonsWith = (profile, { reviewedAt = REVIEWED_AT, edit, model } = {}) => {
    const texts = aiFixtureTexts(SUP, PACKET, {
        profiles: [profile],
        edit: ({ review }) => review(STAR, { profile: model ? { ...profile, model } : profile, reviewedAt, edit })
    });
    return supportingAiReleaseEvaluator.evaluate({ ...texts, now: NOW }).records.find((r) => r.starId === STAR).reasons;
};

test('policy: Carbon Medium (google) is an escalation model only; earlier delegations remain frozen', () => {
    assert.deepEqual(REVIEWER_MODEL_POLICY.providers, ['anthropic', 'google']);
    assert.deepEqual(REVIEWER_MODEL_POLICY.tiers.escalation, ['claude-fable-5-1', 'claude-fable-5-2', 'gemini-4-carbon-medium']);
    assert.deepEqual(REVIEWER_MODEL_POLICY.tiers.default, ['claude-opus-5-5', 'claude-sonnet-5-5', 'gemini-4-carbon-high', 'gemini-4-hydrogen-high']);
    assert.equal(REVIEWER_MODEL_POLICY.modelProviders['gemini-4-carbon-medium'], 'google');
    assert.equal(REVIEWER_MODEL_POLICY.modelProviders['gemini-4-carbon-high'], 'google');
    assert.equal(REVIEWER_MODEL_POLICY.modelProviders['gemini-4-hydrogen-high'], 'google');
    assert.deepEqual(Object.keys(RECORDED_DELEGATIONS), ['OD-P2-02', 'OD-REV-FABLE52-01', 'OD-REV-CARBON-01', 'OD-REV-DEFAULT-AGY-01']);

    // Prior delegations do not widen retroactively.
    assert.equal(OD_P2_02_MODEL_POLICY.provider, 'anthropic');
    assert.equal(OD_P2_02_MODEL_POLICY.models.includes('gemini-4-carbon-medium'), false);
    assert.equal(OD_P2_02_MODEL_POLICY.models.includes('gemini-4-carbon-high'), false);
    assert.equal(OD_REV_FABLE52_01_MODEL_POLICY.provider, 'anthropic');
    assert.equal(OD_REV_FABLE52_01_MODEL_POLICY.models.includes('gemini-4-carbon-medium'), false);
    assert.deepEqual(OD_REV_CARBON_01_MODEL_POLICY.tiers, { default: [], escalation: ['gemini-4-carbon-medium'] });
    assert.equal(OD_REV_CARBON_01_MODEL_POLICY.models.includes('gemini-4-carbon-high'), false);

    // OD-REV-DEFAULT-AGY-01 covers gemini-4-carbon-high & gemini-4-hydrogen-high (google) on tier default only.
    assert.equal(RECORDED_DELEGATIONS['OD-REV-DEFAULT-AGY-01'].modelPolicy, OD_REV_DEFAULT_AGY_01_MODEL_POLICY);
    assert.equal(OD_REV_DEFAULT_AGY_01_MODEL_POLICY.provider, 'google');
    assert.deepEqual(OD_REV_DEFAULT_AGY_01_MODEL_POLICY.tiers, { default: ['gemini-4-carbon-high', 'gemini-4-hydrogen-high'], escalation: [] });
    assert.deepEqual(RECORDED_DELEGATIONS['OD-REV-DEFAULT-AGY-01'].models, ['gemini-pro-orchestrator-argon', 'gemini-4-argon-high']);
    assert.equal(RECORDED_DELEGATIONS['OD-REV-DEFAULT-AGY-01'].effectiveFrom, '2026-11-17T18:03:00Z');
    const defaultDecisionDoc = fileURLToPath(new URL(`../../${RECORDED_DELEGATIONS['OD-REV-DEFAULT-AGY-01'].record}`, import.meta.url));
    assert.match(fs.readFileSync(defaultDecisionDoc, 'utf8'), /gemini-4-carbon-high/);

    // OD-REV-CARBON-01 covers exactly gemini-4-carbon-medium (google) on tier escalation.
    assert.equal(RECORDED_DELEGATIONS['OD-REV-CARBON-01'].modelPolicy, OD_REV_CARBON_01_MODEL_POLICY);
    assert.equal(OD_REV_CARBON_01_MODEL_POLICY.provider, 'google');
    assert.deepEqual(OD_REV_CARBON_01_MODEL_POLICY.tiers, { default: [], escalation: ['gemini-4-carbon-medium'] });
    assert.deepEqual(RECORDED_DELEGATIONS['OD-REV-CARBON-01'].models, ['gemini-pro-orchestrator-argon', 'gemini-4-argon-high', 'claude-opus-5-5']);
    assert.equal(RECORDED_DELEGATIONS['OD-REV-CARBON-01'].effectiveFrom, '2026-11-17T17:15:00Z');
    for (const value of [
        REVIEWER_MODEL_POLICY.providers, REVIEWER_MODEL_POLICY.modelProviders,
        RECORDED_DELEGATIONS['OD-REV-CARBON-01'], OD_REV_CARBON_01_MODEL_POLICY, OD_REV_CARBON_01_MODEL_POLICY.tiers
    ]) {
        assert.ok(Object.isFrozen(value));
    }
    const record = fileURLToPath(new URL(`../../${RECORDED_DELEGATIONS['OD-REV-CARBON-01'].record}`, import.meta.url));
    assert.match(fs.readFileSync(record, 'utf8'), /gemini-4-carbon-medium/);
});

test('a Carbon Medium escalation profile under OD-REV-CARBON-01 is authorized, and its escalation review releases', () => {
    const read = authorization(CARBON_MEDIUM);
    assert.equal(read.authorized, true, read.authorizationProblem);
    assert.equal(registrationProblem(CARBON_MEDIUM, new Map()), null);
    assert.deepEqual(reasonsWith(CARBON_MEDIUM), []);
});

test('Carbon Medium on the default tier is refused on every basis', () => {
    for (const profile of [
        { ...CARBON_MEDIUM, tier: 'default' },
        withRegistration({ ...DELEGATED_PROFILE, provider: 'google', model: 'gemini-4-carbon-medium' }, {}),
        { ...CARBON_MEDIUM, tier: 'default', registration: { basis: 'OWNER_RECORD', addedBy: 'hptbee', registeredAt: REGISTERED_AT } }
    ]) {
        const read = authorization(profile);
        assert.equal(read.authorized, false, profile.registration.basis);
        assert.match(read.authorizationProblem, /model gemini-4-carbon-medium is not allowed for tier default/);
        assert.deepEqual(reasonsWith(profile), [REASONS.AI_PROFILE_NOT_AUTHORIZED]);
    }
});

test('escalation review by Carbon Medium without a real escalationReason is refused', () => {
    assert.deepEqual(reasonsWith(CARBON_MEDIUM, { edit: (r) => { delete r.escalationReason; } }), [REASONS.AI_ESCALATION_REASON_MISSING]);
    assert.deepEqual(reasonsWith(CARBON_MEDIUM, { edit: (r) => { r.escalationReason = '  '; } }), [REASONS.AI_ESCALATION_REASON_MISSING]);
    assert.deepEqual(reasonsWith(CARBON_MEDIUM, { edit: (r) => { r.escalationReason = '<criterion>'; } }), [REASONS.AI_REPORT_PLACEHOLDER]);
});

test('cross-provider spoofing, orchestrator models as reviewers, unapproved models, and out-of-scope delegations are refused', () => {
    const refused = [
        ['cross-provider spoof: anthropic claiming gemini-4-carbon-medium', { ...CARBON_MEDIUM, provider: 'anthropic' }, /provider anthropic is not covered by the reviewer model policy for model gemini-4-carbon-medium/],
        ['cross-provider spoof: google claiming claude-opus-5-5', withRegistration({ ...DELEGATED_PROFILE, provider: 'google' }, {}), /provider google is not covered by the reviewer model policy for model claude-opus-5-5/],
        ['cross-provider spoof: google claiming claude-fable-5-2', withRegistration({ ...DELEGATED_PROFILE, provider: 'google', model: 'claude-fable-5-2', tier: 'escalation' }, { decisionId: 'OD-REV-FABLE52-01', registeredAt: '2026-11-14T03:00:00Z' }), /provider google is not covered by the reviewer model policy for model claude-fable-5-2/],
        ['orchestrator argon registered as reviewer', { ...CARBON_MEDIUM, model: 'gemini-pro-orchestrator-argon' }, /model gemini-pro-orchestrator-argon is not on the allowlist/],
        ['argon high registered as reviewer', { ...CARBON_MEDIUM, model: 'gemini-4-argon-high' }, /model gemini-4-argon-high is not on the allowlist/],
        ['unapproved runtime anthropic model (opus 4.6) excluded by Gemini migration', { ...CARBON_MEDIUM, provider: 'anthropic', tier: 'default', model: 'claude-opus-4-6-thinking' }, /model claude-opus-4-6-thinking is not on the allowlist/],
        ['unapproved runtime anthropic model (sonnet 4.6) excluded by Gemini migration', { ...CARBON_MEDIUM, provider: 'anthropic', tier: 'default', model: 'claude-sonnet-4-6' }, /model claude-sonnet-4-6 is not on the allowlist/],
        ['unapproved openai runtime model', { ...CARBON_MEDIUM, provider: 'openai', tier: 'default', model: 'gpt-oss-120b-medium' }, /provider openai is not covered/],
        ['Carbon Medium registered under OD-P2-02', withRegistration(CARBON_MEDIUM, { decisionId: 'OD-P2-02' }), /provider google is not covered .*delegation OD-P2-02/],
        ['Carbon Medium registered under OD-REV-FABLE52-01', withRegistration(CARBON_MEDIUM, { decisionId: 'OD-REV-FABLE52-01' }), /provider google is not covered .*delegation OD-REV-FABLE52-01/],
        ['registered before OD-REV-CARBON-01 took effect', withRegistration(CARBON_MEDIUM, { registeredAt: '2026-11-17T17:14:59Z' }), /before delegation OD-REV-CARBON-01 took effect/],
        ['self-registered by Carbon Medium agent', withRegistration(CARBON_MEDIUM, { registeredBy: { kind: 'ai-agent', agent: 'antigravity-carbon', model: 'gemini-4-carbon-medium' } }), /registering agent model gemini-4-carbon-medium is not on the allowlist of delegation OD-REV-CARBON-01/],
        ['registered by human kind on OWNER_DELEGATION', withRegistration(CARBON_MEDIUM, { registeredBy: { kind: 'human', agent: 'antigravity-argon', model: 'gemini-pro-orchestrator-argon' } }), /recorded as made by an AI agent/]
    ];
    for (const [label, profile, message] of refused) {
        const read = authorization(profile);
        assert.equal(read.authorized, false, label);
        assert.match(read.authorizationProblem, message, label);
        assert.deepEqual(reasonsWith(profile), [REASONS.AI_PROFILE_NOT_AUTHORIZED], label);
    }
    assert.notEqual(modelPolicyProblem({ kind: 'ai', provider: 'google', model: 'claude-opus-5-5', tier: 'default' }), null);
});

test('committed Carbon Medium and historical Fable profiles verify; pre-registration Carbon Medium reviews are refused', () => {
    const committed = fs.readFileSync(fileURLToPath(new URL('../../docs/knowledge/releases/ai-reviewers.json', import.meta.url)), 'utf8');
    const registry = readAiReviewers(committed, new Map(), NOW).value;
    assert.equal(registry.get('claude-opus-editorial').authorized, true);
    assert.equal(registry.get('claude-fable-escalation').authorized, true);
    assert.equal(registry.get('claude-fable52-escalation').authorized, true);
    const carbonProfile = registry.get('carbon-medium-escalation');
    assert.equal(carbonProfile.authorized, true, carbonProfile?.authorizationProblem);
    assert.equal(carbonProfile.provider, 'google');
    assert.equal(carbonProfile.model, 'gemini-4-carbon-medium');
    assert.equal(carbonProfile.tier, 'escalation');

    assert.deepEqual(reasonsWith(CARBON_MEDIUM, { reviewedAt: '2026-11-17T17:19:00Z' }), [REASONS.AI_TIMESTAMP_BEFORE_PROFILE]);
    assert.deepEqual(reasonsWith(CARBON_MEDIUM, { reviewedAt: '2026-11-16T12:00:00Z' }), [REASONS.AI_TIMESTAMP_BEFORE_PROFILE]);
});

test('Gemini default-tier models (carbon-high & hydrogen-high) authorize under OD-REV-DEFAULT-AGY-01 and remain refused on escalation', () => {
    const DEFAULT_REGISTERED_AT = '2026-11-17T18:04:00Z';
    const DEFAULT_REVIEWED_AT = '2026-11-17T18:05:00Z';
    const DEFAULT_NOW = Date.parse('2026-11-17T18:10:00Z');
    const makeDefault = (model, profileId) => Object.freeze({
        ...CARBON_MEDIUM,
        profileId,
        provider: 'google',
        model,
        tier: 'default',
        registration: Object.freeze({
            basis: 'OWNER_DELEGATION',
            decisionId: 'OD-REV-DEFAULT-AGY-01',
            registeredBy: Object.freeze({ kind: 'ai-agent', agent: 'antigravity-argon', model: 'gemini-pro-orchestrator-argon' }),
            registeredAt: DEFAULT_REGISTERED_AT
        })
    });
    for (const [model, id] of [['gemini-4-carbon-high', 'fixture-carbon-high-default'], ['gemini-4-hydrogen-high', 'fixture-hydrogen-high-default']]) {
        const prof = makeDefault(model, id);
        const read = readAiReviewers(aiReviewersText([prof]), new Map(), DEFAULT_NOW).value.get(prof.profileId);
        assert.equal(read.authorized, true, read.authorizationProblem);
        const texts = aiFixtureTexts(SUP, PACKET, {
            profiles: [prof],
            edit: ({ review }) => review(STAR, { profile: prof, reviewedAt: DEFAULT_REVIEWED_AT })
        });
        assert.deepEqual(supportingAiReleaseEvaluator.evaluate({ ...texts, now: DEFAULT_NOW }).records.find((r) => r.starId === STAR).reasons, []);

        // Cannot register as escalation or with anthropic provider spoof.
        const asEscalation = readAiReviewers(aiReviewersText([{ ...prof, tier: 'escalation' }]), new Map(), DEFAULT_NOW).value.get(prof.profileId);
        assert.equal(asEscalation.authorized, false);
        assert.match(asEscalation.authorizationProblem, /is not allowed for tier escalation/);

        const spoofed = readAiReviewers(aiReviewersText([{ ...prof, provider: 'anthropic' }]), new Map(), DEFAULT_NOW).value.get(prof.profileId);
        assert.equal(spoofed.authorized, false);
        assert.match(spoofed.authorizationProblem, /is not covered by the reviewer model policy for model/);
    }
    // Pre-cutoff refusal.
    const preCutoff = withRegistration(makeDefault('gemini-4-carbon-high', 'fixture-too-early'), { registeredAt: '2026-11-17T18:02:59Z' });
    const preRead = readAiReviewers(aiReviewersText([preCutoff]), new Map(), DEFAULT_NOW).value.get('fixture-too-early');
    assert.equal(preRead.authorized, false);
    assert.match(preRead.authorizationProblem, /before delegation OD-REV-DEFAULT-AGY-01 took effect/);

    // Verify committed carbon-high-editorial profile in ai-reviewers.json.
    const committed = fs.readFileSync(fileURLToPath(new URL('../../docs/knowledge/releases/ai-reviewers.json', import.meta.url)), 'utf8');
    const committedReg = readAiReviewers(committed, new Map(), DEFAULT_NOW).value;
    const carbonHighProfile = committedReg.get('carbon-high-editorial');
    assert.equal(carbonHighProfile.authorized, true, carbonHighProfile?.authorizationProblem);
    assert.equal(carbonHighProfile.provider, 'google');
    assert.equal(carbonHighProfile.model, 'gemini-4-carbon-high');
    assert.equal(carbonHighProfile.tier, 'default');
});

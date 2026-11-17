// OD-REV-FABLE52-01: Claude Fable 5.2 (thinking effort low) as the escalation reviewer, added beside Fable 5.1.
// Every profile, report and decision here is an in-memory TEST FIXTURE over the synthetic supporting packet.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
    REASONS, RECORDED_DELEGATIONS, REVIEWER_MODEL_POLICY, OD_P2_02_MODEL_POLICY, OD_REV_FABLE52_01_MODEL_POLICY,
    readAiReviewers, registrationProblem, supportingAiReleaseEvaluator
} from '../src/knowledge/stars/aiReleasePolicy.js';
import { LIBRARIES } from '../scripts/buildStarRelease.mjs';
import { packetText as supportingPacketText } from './fixtures/supportingStarFixtures.mjs';
import { aiFixtureTexts, aiReviewersText, DELEGATED_PROFILE, withRegistration } from './fixtures/aiReleaseFixtures.mjs';

const SUP = LIBRARIES.supportingStarsV1;
const PACKET = supportingPacketText();
const STAR = 'da_la';
const REGISTERED_AT = '2026-11-14T03:00:00Z';
const REVIEWED_AT = '2026-11-14T04:00:00Z';
const NOW = Date.parse('2026-11-14T05:00:00Z');
const FABLE52 = Object.freeze({
    ...DELEGATED_PROFILE, profileId: 'fixture-fable52-escalation', model: 'claude-fable-5-2', tier: 'escalation',
    registration: Object.freeze({ basis: 'OWNER_DELEGATION', decisionId: 'OD-REV-FABLE52-01', registeredBy: Object.freeze({ kind: 'ai-agent', agent: 'claude-code', model: 'claude-opus-5-5' }), registeredAt: REGISTERED_AT })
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

test('policy: Fable 5.2 is an escalation model only; OD-P2-02 keeps its original coverage', () => {
    assert.deepEqual(REVIEWER_MODEL_POLICY.tiers.escalation, ['claude-fable-5-1', 'claude-fable-5-2', 'gemini-4-carbon-medium']);
    assert.deepEqual(REVIEWER_MODEL_POLICY.tiers.default, ['claude-opus-5-5', 'claude-sonnet-5-5', 'gemini-4-carbon-high', 'gemini-4-hydrogen-high']);
    assert.ok(REVIEWER_MODEL_POLICY.models.includes('claude-fable-5-2'));
    assert.deepEqual(Object.keys(RECORDED_DELEGATIONS), ['OD-P2-02', 'OD-REV-FABLE52-01', 'OD-REV-CARBON-01', 'OD-REV-DEFAULT-AGY-01']);
    // No retroactive widening: OD-P2-02 records the policy of its own date.
    assert.equal(RECORDED_DELEGATIONS['OD-P2-02'].modelPolicy, OD_P2_02_MODEL_POLICY);
    assert.deepEqual(OD_P2_02_MODEL_POLICY.tiers.escalation, ['claude-fable-5-1']);
    assert.equal(OD_P2_02_MODEL_POLICY.models.includes('claude-fable-5-2'), false);
    // The new delegation covers exactly one pairing and one registering-agent model.
    assert.equal(RECORDED_DELEGATIONS['OD-REV-FABLE52-01'].modelPolicy, OD_REV_FABLE52_01_MODEL_POLICY);
    assert.deepEqual(OD_REV_FABLE52_01_MODEL_POLICY.tiers, { default: [], escalation: ['claude-fable-5-2'] });
    assert.deepEqual(RECORDED_DELEGATIONS['OD-REV-FABLE52-01'].models, ['claude-opus-5-5']);
    assert.equal(RECORDED_DELEGATIONS['OD-REV-FABLE52-01'].effectiveFrom, '2026-11-14T02:50:00Z');
    for (const value of [RECORDED_DELEGATIONS['OD-REV-FABLE52-01'], OD_REV_FABLE52_01_MODEL_POLICY, OD_P2_02_MODEL_POLICY, OD_P2_02_MODEL_POLICY.tiers]) assert.ok(Object.isFrozen(value));
    const record = fileURLToPath(new URL(`../../${RECORDED_DELEGATIONS['OD-REV-FABLE52-01'].record}`, import.meta.url));
    assert.match(fs.readFileSync(record, 'utf8'), /Fable 5\.2 Low/);
});

test('a Fable 5.2 escalation profile under OD-REV-FABLE52-01 is authorized, and its review with an escalationReason releases', () => {
    const read = authorization(FABLE52);
    assert.equal(read.authorized, true, read.authorizationProblem);
    assert.equal(registrationProblem(FABLE52, new Map()), null);
    assert.deepEqual(reasonsWith(FABLE52), []);
});

test('Fable 5.2 on the default tier is refused on every basis', () => {
    for (const profile of [
        { ...FABLE52, tier: 'default' },
        withRegistration({ ...DELEGATED_PROFILE, model: 'claude-fable-5-2' }, {}),
        { ...FABLE52, tier: 'default', registration: { basis: 'OWNER_RECORD', addedBy: 'hptbee', registeredAt: REGISTERED_AT } }
    ]) {
        const read = authorization(profile);
        assert.equal(read.authorized, false, profile.registration.basis);
        assert.match(read.authorizationProblem, /model claude-fable-5-2 is not allowed for tier default/);
        assert.deepEqual(reasonsWith(profile), [REASONS.AI_PROFILE_NOT_AUTHORIZED]);
    }
});

test('an escalation review without a real escalationReason is refused', () => {
    assert.deepEqual(reasonsWith(FABLE52, { edit: (r) => { delete r.escalationReason; } }), [REASONS.AI_ESCALATION_REASON_MISSING]);
    assert.deepEqual(reasonsWith(FABLE52, { edit: (r) => { r.escalationReason = '  '; } }), [REASONS.AI_ESCALATION_REASON_MISSING]);
    assert.deepEqual(reasonsWith(FABLE52, { edit: (r) => { r.escalationReason = '<criterion>'; } }), [REASONS.AI_REPORT_PLACEHOLDER]);
});

test('fake models, fake profiles and out-of-scope registrations are refused', () => {
    const refused = [
        ['an unlisted Fable model', { ...FABLE52, model: 'claude-fable-5-3' }, /model claude-fable-5-3 is not on the allowlist/],
        ['Fable 5.2 registered under OD-P2-02', withRegistration(FABLE52, { decisionId: 'OD-P2-02' }), /not on the allowlist .*delegation OD-P2-02|not allowed for tier escalation.*delegation OD-P2-02/],
        ['an Opus profile registered under OD-REV-FABLE52-01', withRegistration({ ...DELEGATED_PROFILE }, { decisionId: 'OD-REV-FABLE52-01', registeredAt: REGISTERED_AT }), /delegation OD-REV-FABLE52-01/],
        ['registered before OD-REV-FABLE52-01 took effect', withRegistration(FABLE52, { registeredAt: '2026-11-14T02:49:59Z' }), /before delegation OD-REV-FABLE52-01 took effect/],
        ['registered by a Fable agent', withRegistration(FABLE52, { registeredBy: { kind: 'ai-agent', agent: 'claude-code', model: 'claude-fable-5-2' } }), /registering agent model claude-fable-5-2 is not on the allowlist of delegation OD-REV-FABLE52-01/],
        ['registered by something that is not an AI agent', withRegistration(FABLE52, { registeredBy: { kind: 'human', agent: 'claude-code', model: 'claude-opus-5-5' } }), /recorded as made by an AI agent/]
    ];
    for (const [label, profile, message] of refused) {
        const read = authorization(profile);
        assert.equal(read.authorized, false, label);
        assert.match(read.authorizationProblem, message, label);
        assert.deepEqual(reasonsWith(profile), [REASONS.AI_PROFILE_NOT_AUTHORIZED], label);
    }
    // A report claiming Fable 5.2 under a profile whose model is Fable 5.1 does not verify.
    const fable51 = { ...DELEGATED_PROFILE, profileId: 'fixture-fable51-escalation', model: 'claude-fable-5-1', tier: 'escalation', registration: { ...DELEGATED_PROFILE.registration } };
    assert.notDeepEqual(reasonsWith(fable51, { reviewedAt: '2026-10-24T02:00:00Z', model: 'claude-fable-5-2' }), []);
    // A decision naming an unregistered profile id does not verify.
    assert.notDeepEqual(reasonsWith(FABLE52, { edit: (r) => { r.profileId = 'fixture-unregistered'; } }), []);
});

test('Fable 5.1 history keeps verifying, and no Fable 5.2 approval is legitimized retroactively', () => {
    const fable51 = { ...DELEGATED_PROFILE, profileId: 'fixture-fable51-escalation', model: 'claude-fable-5-1', tier: 'escalation', registration: { ...DELEGATED_PROFILE.registration } };
    assert.equal(authorization(fable51).authorized, true);
    assert.deepEqual(reasonsWith(fable51, { reviewedAt: '2026-10-24T02:00:00Z' }), []);
    // The committed Fable 5.1 profile is unchanged and still authorized.
    const committed = fs.readFileSync(fileURLToPath(new URL('../../docs/knowledge/releases/ai-reviewers.json', import.meta.url)), 'utf8');
    const registry = readAiReviewers(committed, new Map(), NOW).value;
    const old = registry.get('claude-fable-escalation');
    assert.equal(old.authorized, true);
    assert.equal(JSON.parse(committed).profiles.find((p) => p.profileId === 'claude-fable-escalation').model, 'claude-fable-5-1');
    // A Fable 5.2 review dated before its profile's registration, or before the delegation existed, is refused.
    assert.deepEqual(reasonsWith(FABLE52, { reviewedAt: '2026-11-14T02:59:00Z' }), [REASONS.AI_TIMESTAMP_BEFORE_PROFILE]);
    assert.deepEqual(reasonsWith(FABLE52, { reviewedAt: '2026-11-13T12:00:00Z' }), [REASONS.AI_TIMESTAMP_BEFORE_PROFILE]);
});

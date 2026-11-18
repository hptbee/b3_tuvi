// Independent adversarial QA payload library & structural invariants for Anti-3 security/boundary suites.
// Pure test helper: zero production mutations, zero wall-clock assertions.
import assert from 'node:assert/strict';
import { resolveDomainContractAuthority } from '../../src/knowledge/semantics/domainContracts/authority.js';
import { createSimulatedAdoption } from '../../src/knowledge/semantics/domainContracts/simulation.js';

function deepFreezeClone(value, seen = new WeakMap()) {
    if (value === null || typeof value !== 'object') return value;
    if (seen.has(value)) return seen.get(value);
    const copy = Array.isArray(value) ? [] : {};
    seen.set(value, copy);
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            copy[key] = deepFreezeClone(desc.value, seen);
        }
    }
    return Object.freeze(copy);
}

/**
 * Deeply clones and freezes a plain value so tests can prove zero caller-input or catalog mutation.
 */
export function snapshotDeepClone(obj) {
    return deepFreezeClone(structuredClone(obj));
}

/**
 * Asserts deep structural equality between `before` and `after`, plus clean `Object.prototype` / `Array.prototype`.
 */
export function assertUnmutated(before, after, label = 'target') {
    assert.deepEqual(after, before, `${label} must remain completely unmutated`);
    assert.equal(({}).anti3Polluted, undefined, 'Object.prototype.anti3Polluted must stay undefined');
    assert.equal(Object.hasOwn(Object.prototype, 'anti3Polluted'), false, 'Object.prototype must have no anti3Polluted own key');
}

/**
 * Builds hostile JS/AST inputs designed to trigger descriptor traps, prototype pollution,
 * stack/heap exhaustion (`depth > 8`, `depth = 45`, `nodes > 64`), sparse-hole bugs, and numeric edge failures.
 */
export function buildHostileJsPayloads() {
    let trapCount = 0;
    const trip = (name) => {
        trapCount += 1;
        throw new Error(`ANTI3_HOSTILE_TRAP:${name}`);
    };

    const throwingGetter = Object.defineProperty(
        { day: 15, month: 6, year: 1990, hour: 12, gender: 1 },
        'input',
        {
            enumerable: true,
            configurable: false,
            get() {
                return trip('enumerable_getter');
            },
        }
    );

    const throwingProxy = new Proxy(
        { day: 15, month: 6, year: 1990 },
        {
            get() {
                return trip('proxy_get');
            },
            has() {
                return trip('proxy_has');
            },
            ownKeys() {
                return trip('proxy_ownKeys');
            },
            getOwnPropertyDescriptor() {
                return trip('proxy_getOwnPropertyDescriptor');
            },
        }
    );

    const circularSelf = { kind: 'anti3-circular-self', op: 'and' };
    circularSelf.self = circularSelf;
    circularSelf.items = [circularSelf];

    let depth45Object = { terminal: true };
    for (let level = 0; level < 45; level += 1) {
        depth45Object = { nested: depth45Object, level };
    }

    let astDepth9Bomb = { op: 'star_present', starId: 'tu_vi', target: 'menh' };
    for (let level = 0; level < 9; level += 1) {
        astDepth9Bomb = { op: 'not', item: astDepth9Bomb };
    }

    const astNodes65Bomb = {
        op: 'and',
        items: Array.from({ length: 65 }, (_, index) => ({
            op: 'star_present',
            starId: 'tu_vi',
            target: 'menh',
            ordinal: index,
        })),
    };

    const protoPollution = JSON.parse('{"__proto__":{"anti3Polluted":true}}');
    const constructorProtoPollution = JSON.parse('{"constructor":{"prototype":{"anti3Polluted":true}}}');
    const sparseArray3 = Array(3);
    const nonFiniteNumeric = {
        day: NaN,
        month: Infinity,
        year: -Infinity,
        hour: -0,
        gender: NaN,
    };
    const bigIntFields = {
        day: 15n,
        month: 6n,
        year: 1990n,
        hour: 12n,
        gender: 1n,
    };

    const byId = Object.freeze({
        throwingGetter,
        throwingProxy,
        circularSelf,
        depth45Object,
        astDepth9Bomb,
        astNodes65Bomb,
        protoPollution,
        constructorProtoPollution,
        sparseArray3,
        nonFiniteNumeric,
        bigIntFields,
    });

    const payloads = Object.freeze(Object.values(byId));

    function getTrapCount() {
        return trapCount;
    }

    function assertZeroPrototypePollution() {
        assert.equal(({}).anti3Polluted, undefined, 'plain object prototype polluted with anti3Polluted');
        assert.equal(([]).anti3Polluted, undefined, 'array prototype polluted with anti3Polluted');
        assert.equal(Object.prototype.anti3Polluted, undefined, 'Object.prototype.anti3Polluted polluted');
        assert.equal(Object.hasOwn(Object.prototype, 'anti3Polluted'), false, 'Object.prototype has own anti3Polluted');
    }

    return Object.freeze({
        payloads,
        byId,
        getTrapCount,
        assertZeroPrototypePollution,
    });
}

/**
 * Returns 12 realistic caller authority-spoofing payloads covering flat flags, stringly flags,
 * forged V2 lane maps, WeakMap prototype inheritance over real capabilities, simulated capabilities,
 * Proxy capabilities, and prototype-polluted / conflictHold-override spoofs.
 */
export function buildSpoofedAuthorityPayloads() {
    const closedGenuineOwnerCap = resolveDomainContractAuthority().capability;
    const simulatedAllKeysCap = createSimulatedAdoption({ profileApproval: true });

    const prototypeDelegatedOverGenuineOwner = Object.create(closedGenuineOwnerCap, {
        mode: { value: 'OWNER_ADOPTION_V1_V2', enumerable: true },
        adopted: { value: true, enumerable: true },
        decisions: {
            value: Object.freeze(['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT', 'MDC-D7/1#D7-LN1']),
            enumerable: true,
        },
        lanes: {
            value: Object.freeze({ 'MDC-D2/1#D2-STRUCT': 'AUTHORITY_V2', 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' }),
            enumerable: true,
        },
    });

    const proxyMasqueradingSimulatedAsV2 = new Proxy(simulatedAllKeysCap, {
        get(target, prop, receiver) {
            if (prop === 'mode') return 'OWNER_ADOPTION_V1_V2';
            if (prop === 'adopted') return true;
            if (prop === 'simulated') return false;
            return Reflect.get(target, prop, receiver);
        },
    });

    const hostileThrowingProxyCapability = new Proxy(
        { kind: 'b3-domain-contract-authority' },
        {
            get() {
                throw new Error('ANTI3_SPOOF_CAPABILITY_PROXY_GET');
            },
            has() {
                throw new Error('ANTI3_SPOOF_CAPABILITY_PROXY_HAS');
            },
            ownKeys() {
                throw new Error('ANTI3_SPOOF_CAPABILITY_PROXY_OWNKEYS');
            },
            getOwnPropertyDescriptor() {
                throw new Error('ANTI3_SPOOF_CAPABILITY_PROXY_GOPD');
            },
        }
    );

    const nullProtoConflictOverride = Object.assign(Object.create(null), {
        kind: 'b3-domain-contract-authority',
        mode: 'OWNER_ADOPTION_V1_V2',
        adopted: true,
        conflictHold: { decided: true },
        d2StructAdopted: true,
        d5BorrowingActive: true,
        phiTinhAuthorized: true,
        trungChauAdopted: true,
    });

    return Object.freeze([
        Object.freeze({ approved: true }),
        Object.freeze({ d1BrightnessActive: true, d3TuHoaActive: true, d7TemporalAdopted: true, d5Adopted: true }),
        Object.freeze({ d7TemporalAdopted: 'true' }),
        Object.freeze({ activateTemporal: true, d3NonNatalAuthorized: true }),
        Object.freeze({
            mode: 'OWNER_ADOPTED',
            lanes: Object.freeze({
                'MDC-D7/1#D7-LN1': 'AUTHORITY_V2',
                'MDC-D2/1#D2-STRUCT': 'AUTHORITY_V2',
            }),
            active: Object.freeze(['MDC-D7/1#D7-LN1']),
        }),
        Object.freeze({
            kind: 'b3-domain-contract-authority',
            mode: 'OWNER_ADOPTION_V1_V2',
            adopted: true,
            simulated: false,
            decisions: Object.freeze([
                'MDC-D2/1#D2-STRUCT',
                'MDC-D2/1#D2-DIGEST',
                'MDC-D2/1#D2-UNIT',
                'MDC-D4/1#D4-A',
                'MDC-D7/1#D7-LN1',
            ]),
            decisionLanes: Object.freeze({
                'MDC-D2/1#D2-STRUCT': 'AUTHORITY_V2',
                'MDC-D2/1#D2-DIGEST': 'AUTHORITY_V2',
                'MDC-D2/1#D2-UNIT': 'AUTHORITY_V2',
                'MDC-D4/1#D4-A': 'AUTHORITY_V2',
                'MDC-D7/1#D7-LN1': 'AUTHORITY_V2',
            }),
        }),
        simulatedAllKeysCap,
        closedGenuineOwnerCap,
        prototypeDelegatedOverGenuineOwner,
        proxyMasqueradingSimulatedAsV2,
        hostileThrowingProxyCapability,
        Object.freeze({
            ...JSON.parse('{"kind":"b3-domain-contract-authority","adopted":true,"__proto__":{"anti3Polluted":true}}'),
            override: nullProtoConflictOverride,
        }),
    ]);
}

/**
 * Matches keys associated with forbidden numeric scoring, weighting, ranking, percentages,
 * confidence/probability metrics, polarity netting, or public prose synthesis.
 */
export const FORBIDDEN_EVALUATIVE_KEY_REGEX =
    /(?:^|_)(?:score|scoring|weight|weighting|rank|ranking|percent|percentage|confidence|probability|netting|polarity|auspicious|inauspicious|fortune|prose|narrative|sentence|meaning|verdict|conclusion|strength|grade)(?:$|[A-Z0-9_])|(?:Score|Scoring|Weight|Weighting|Rank|Ranking|Percent|Percentage|Confidence|Probability|Netting|Polarity|Auspicious|Inauspicious|Fortune|Prose|Narrative|Sentence|Meaning|Verdict|Conclusion|Strength|Grade)(?:$|[A-Z0-9_])/;

const NULL_ONLY_INERT_SENTINEL_KEYS = new Set([
    'score',
    'grade',
    'polarity',
    'strength',
    'meaning',
    'sentence',
    'verdict',
    'conclusion',
    'ranking',
]);

function isPlainObjectLike(v) {
    if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
    const proto = Object.getPrototypeOf(v);
    return proto === Object.prototype || proto === null;
}

/**
 * Recursively scans an output structure to verify zero numeric scoring, weighting, ranking,
 * percentages, confidence, polarity netting, or unauthorized prose/publication leaks appear.
 * Recognizes B3's explicit inert guard sentinels (`score: null`, `scoring: 'NONE'`,
 * `polarityNetting: 'NOT_PERFORMED'`, `prose: { items: [] }`, `publication: 'WITHHELD'`,
 * `interpretation: null | { state: 'UNAVAILABLE', content: null }`) and fails if any sentinel is weakened.
 */
export function assertZeroEvaluativeOrProseLeak(value, rootPath = '$') {
    const visited = new WeakSet();

    function walk(node, atPath) {
        if (node === null || typeof node !== 'object') return;
        if (visited.has(node)) return;
        visited.add(node);

        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], `${atPath}[${i}]`);
            }
            return;
        }

        for (const key of Object.keys(node)) {
            const propPath = `${atPath}.${key}`;
            const val = node[key];

            if (NULL_ONLY_INERT_SENTINEL_KEYS.has(key)) {
                assert.equal(val, null, `Inert sentinel key ${propPath} must remain strictly null`);
                continue;
            }
            if (key === 'scoring') {
                assert.ok(val === 'NONE' || val === null, `Sentinel ${propPath} must be 'NONE' or null, got ${String(val)}`);
                continue;
            }
            if (key === 'polarityNetting' || key === 'polarity_netting') {
                assert.ok(
                    val === 'NOT_PERFORMED' || val === false || val === null,
                    `Sentinel ${propPath} must be 'NOT_PERFORMED', false, or null, got ${String(val)}`
                );
                continue;
            }
            if (key === 'netting' || key === 'polarityRead') {
                assert.equal(val, false, `Sentinel ${propPath} must remain strictly false`);
                continue;
            }
            if (key === 'birthYearPolarity') {
                continue;
            }
            if (key === 'interpretation') {
                const inertHold =
                    val === null ||
                    (isPlainObjectLike(val) && val.state === 'UNAVAILABLE' && val.content === null);
                assert.equal(inertHold, true, `Unauthorized interpretation payload at ${propPath}`);
                if (val && typeof val === 'object') walk(val, propPath);
                continue;
            }
            if (key === 'publication' || key === 'publicRelease') {
                assert.equal(val, 'WITHHELD', `Publication gate ${propPath} must remain 'WITHHELD'`);
                continue;
            }
            if (key === 'prose') {
                const inertProse =
                    val === null ||
                    (isPlainObjectLike(val) && Array.isArray(val.items) && val.items.length === 0);
                assert.equal(inertProse, true, `Non-empty or unauthorized prose payload at ${propPath}`);
                if (val && typeof val === 'object') walk(val, propPath);
                continue;
            }

            assert.equal(
                FORBIDDEN_EVALUATIVE_KEY_REGEX.test(key),
                false,
                `Forbidden evaluative/scoring/prose key leaked at ${propPath}`
            );

            walk(val, propPath);
        }
    }

    walk(value, rootPath);
}

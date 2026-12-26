#!/usr/bin/env node
// Early V3 prose-hygiene CLI & shrink-only regression gate (P7A-T004A).
// Usage:
//   node scripts/release/check-v3-prose-hygiene.mjs --check
//   node scripts/release/check-v3-prose-hygiene.mjs --strict
//   node scripts/release/check-v3-prose-hygiene.mjs --check --json
//   node scripts/release/check-v3-prose-hygiene.mjs --strict --release <path>
//
// Pure read-only scanner. Zero imports from or into aiReleasePolicy.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getStarById } from '../../backend/src/engine/starCatalog.js';
import {
    normalizeForComparison,
    personalPredictionHits,
    textSimilarity
} from '../../backend/src/knowledge/semantics/contextualQuality.js';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..');
export const DEFAULT_RELEASE_PATH = path.join(
    REPO_ROOT,
    'backend',
    'src',
    'knowledge',
    'v3Release',
    'v3-release.v1.json'
);

export const PUBLIC_CONTENT_FIELDS = Object.freeze([
    'paragraphs',
    'conditionVi',
    'exclusionVi',
    'cautionVi',
    'sourceExplanationVi',
    'relationNoticeVi',
    'attributionVi',
    'sourceDisclosureVi',
    'formationName'
]);

export const DISCLOSURE_FIELDS = Object.freeze([
    'attributionVi',
    'sourceDisclosureVi',
    'cautionVi'
]);

export const RULE_PATTERNS = Object.freeze({
    RAW_HAN: /\p{Script=Han}/u,
    INTERNAL_MDC: /\bMDC-[A-Z0-9-]+\/[0-9]+/u,
    INTERNAL_CODE: /\b(?:SCOPE-[0-9]+|EX-[0-9]+|CO-[0-9]+|P2-HAO|L-10|D-0[0-9]|FD-P3-[A-Z0-9-]+|FD-V[0-9]+|W3-PURE-|RF-P1-|P3C-[A-Z0-9-]+|combo_[0-9]+)\b/u,
    SOURCE_LINE_CITATION: /\bJ[12]:[0-9]+(?:-[0-9]+)?\b/u,
    STALE_REVISION_META: /trước đó[^.]{0,120}(?:đã bỏ|được gỡ|đã sửa|thay thế|bản cũ|phiên bản trước|được giữ lại)/iu
});

export const RULE_CODES = Object.freeze([
    'RAW_HAN',
    'INTERNAL_MDC',
    'INTERNAL_CODE',
    'SOURCE_LINE_CITATION',
    'STALE_REVISION_META',
    'PRECONDITION_DROPPED',
    'RULE_G_CERTAINTY'
]);

export const LEVEL_C_PATTERN = /không ghi mục riêng trực tiếp|chưa có diễn giải sách cổ riêng|không ghi câu luận trực tiếp|không có câu luận riêng|không có mục riêng|chưa tìm thấy câu luận|chưa có lời luận trực tiếp/iu;
export const PLACEHOLDER_CONDITION_PATTERN = /^(?:n\/a|none|tbd|todo|null|undefined|[-—–_.]+|không có|chưa có)$/iu;
export const CROSS_PALACE_DICE_THRESHOLD = 0.8;

// Shrink-only baseline offender allowlist measured from v3-release.v1.json at base e83ab9bb.
// 30 unique released units across 1,236 released candidates.
// Never add new candidateIds or new rule codes here; remove entries as units are cleaned.
export const BASELINE_OFFENDER_ALLOWLIST = Object.freeze({
    'v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5': Object.freeze(['RAW_HAN']),
    'v3u-UDI6bGllbV90cmluaDp0YXRfYWNoOjE': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6bGllbV90cmluaDpub19ib2M6MQ': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6bGllbV90cmluaDpwaHVjX2R1Yzo1': Object.freeze(['RAW_HAN']),
    'v3u-UDI6bGllbV90cmluaDpxdWFuX2xvYzoy': Object.freeze(['RAW_HAN']),
    'v3u-UDI6cGhhX3F1YW46aHV5bmhfZGU6MQ': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6cGhhX3F1YW46cGh1X3RoZToy': Object.freeze(['RAW_HAN']),
    'v3u-UDI6dGhhaV9hbTp0dV90dWM6MQ': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhaV9hbTpkaWVuX3RyYWNoOjE': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhaV9hbTpodXluaF9kZTox': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhaV9kdW9uZzpkaWVuX3RyYWNoOjE': Object.freeze(['SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhaV9kdW9uZzpwaHVfbWF1OjE': Object.freeze(['SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhaV9kdW9uZzpwaHVfdGhlOjE': Object.freeze(['SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhaV9kdW9uZzpxdWFuX2xvYzox': Object.freeze(['INTERNAL_CODE', 'RAW_HAN', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhbV9sYW5nOm5vX2JvYzox': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjI': Object.freeze(['RAW_HAN']),
    'v3u-UDI6dGhhbV9sYW5nOnBodWNfZHVjOjM': Object.freeze(['RAW_HAN']),
    'v3u-UDI6dGhhbV9sYW5nOnRoaWVuX2RpOjE': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhhdF9zYXQ6cXVhbl9sb2M6Mg': Object.freeze(['RAW_HAN']),
    'v3u-UDI6dGhpZW5fbHVvbmc6bm9fYm9jOjI': Object.freeze(['RAW_HAN']),
    'v3u-UDI6dGhpZW5fbHVvbmc6cGh1X21hdTox': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhpZW5fbHVvbmc6dGFpX2JhY2g6MQ': Object.freeze(['INTERNAL_CODE', 'INTERNAL_MDC', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dGhpZW5fdHVvbmc6cXVhbl9sb2M6NQ': Object.freeze(['RAW_HAN']),
    'v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mg': Object.freeze(['INTERNAL_CODE', 'INTERNAL_MDC', 'STALE_REVISION_META']),
    'v3u-UDI6dGhpZW5fdHVvbmc6dGFpX2JhY2g6Mw': Object.freeze(['INTERNAL_CODE', 'INTERNAL_MDC', 'STALE_REVISION_META']),
    'v3u-UDI6dGhpZW5fZG9uZzpodXluaF9kZTox': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dnVfa2h1YzpodXluaF9kZTox': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dnVfa2h1YzpwaHVfdGhlOjE': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6dnVfa2h1YzpxdWFuX2xvYzox': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION']),
    'v3u-UDI6Y3VfbW9uOm5vX2JvYzox': Object.freeze(['INTERNAL_CODE', 'SOURCE_LINE_CITATION'])
});

function countWords(text) {
    if (typeof text !== 'string') return 0;
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/u).length;
}

function getFieldStrings(publicContent, field) {
    if (!publicContent || typeof publicContent !== 'object') return [];
    if (field === 'paragraphs') {
        if (!Array.isArray(publicContent.paragraphs)) return [];
        return publicContent.paragraphs
            .map((value, index) => (typeof value === 'string' ? { field: `paragraphs[${index}]`, text: value } : null))
            .filter(Boolean);
    }
    const value = publicContent[field];
    return typeof value === 'string' ? [{ field, text: value }] : [];
}

function extractQuotedTerms(text) {
    const terms = [];
    for (const match of text.matchAll(/[“"]([^”"]{2,80})[”"]/gu)) {
        const cleaned = match[1].normalize('NFC').trim();
        if (cleaned) terms.push(cleaned);
    }
    return [...new Set(terms)];
}

export function classifyStratum(candidate) {
    const pc = candidate?.publicContent;
    const body = Array.isArray(pc?.paragraphs) ? pc.paragraphs.join(' ') : '';
    if (LEVEL_C_PATTERN.test(body)) return 'LEVEL_C';
    if (typeof pc?.formationName === 'string' && pc.formationName.trim().length > 0) return 'FORMATION';
    const star = typeof pc?.starId === 'string' ? getStarById(pc.starId) : null;
    return star?.category === 'chinh_tinh' ? 'MAJ_EXP' : 'SUP_EXP';
}

export function checkPreconditionDropped({
    conditionVi,
    priorConditionVi = null,
    requiredConditionTokens = null,
    hasSourceCondition = false,
    cohostStarIds = null
} = {}) {
    const findings = [];
    const current = typeof conditionVi === 'string' ? conditionVi.normalize('NFC').trim() : '';
    const prior = typeof priorConditionVi === 'string' ? priorConditionVi.normalize('NFC').trim() : '';
    const tokens = Array.isArray(requiredConditionTokens)
        ? requiredConditionTokens.filter((t) => typeof t === 'string' && t.trim().length > 0)
        : [];
    const hasCohosts = Array.isArray(cohostStarIds) && cohostStarIds.length > 0;
    const expectsCondition = hasSourceCondition === true || prior.length > 0 || tokens.length > 0 || hasCohosts;

    if (!current || PLACEHOLDER_CONDITION_PATTERN.test(current)) {
        findings.push({
            rule: 'PRECONDITION_DROPPED',
            field: 'conditionVi',
            match: !current ? '<empty>' : current,
            reason: expectsCondition
                ? 'Source/prior condition metadata is present, but conditionVi is blank or placeholder.'
                : 'conditionVi is blank or placeholder.'
        });
        return findings;
    }

    const loweredCurrent = current.toLowerCase();

    if (tokens.length > 0) {
        const missing = tokens.filter((token) => !loweredCurrent.includes(token.normalize('NFC').toLowerCase()));
        if (missing.length > 0) {
            findings.push({
                rule: 'PRECONDITION_DROPPED',
                field: 'conditionVi',
                match: missing.join(', '),
                reason: 'Required condition token(s) from source metadata are missing from conditionVi.'
            });
        }
    }

    if (prior.length > 0) {
        const quotedPrior = extractQuotedTerms(prior);
        const missingQuoted = quotedPrior.filter((term) => !loweredCurrent.includes(term.toLowerCase()));
        if (missingQuoted.length > 0) {
            findings.push({
                rule: 'PRECONDITION_DROPPED',
                field: 'conditionVi',
                match: missingQuoted.join(', '),
                reason: 'Quoted precondition term(s) from priorConditionVi were dropped from conditionVi.'
            });
        } else {
            const normPrior = normalizeForComparison(prior);
            const normCurrent = normalizeForComparison(current);
            const priorWords = new Set(normPrior.split(' ').filter(Boolean));
            const currentWords = new Set(normCurrent.split(' ').filter(Boolean));
            if (priorWords.size > 0) {
                let shared = 0;
                for (const word of priorWords) {
                    if (currentWords.has(word)) shared += 1;
                }
                const recall = shared / priorWords.size;
                if (recall < 0.25) {
                    findings.push({
                        rule: 'PRECONDITION_DROPPED',
                        field: 'conditionVi',
                        match: `word_recall=${recall.toFixed(2)}`,
                        reason: 'conditionVi lost most of the wording from priorConditionVi.'
                    });
                }
            }
        }
    }

    if (hasCohosts && /đứng một mình|độc thủ/iu.test(current)) {
        findings.push({
            rule: 'PRECONDITION_DROPPED',
            field: 'conditionVi',
            match: 'cohost_contradicts_solo',
            reason: 'Unit declares cohostStarIds, but conditionVi describes a solo placement.'
        });
    }

    return findings;
}

export function scanCandidateProse(candidate, options = {}) {
    const candidateId = candidate?.candidateId ?? '<unknown>';
    const pc = candidate?.publicContent;
    const stratum = classifyStratum(candidate);
    const findings = [];
    const matchedRules = new Set();

    if (!pc || typeof pc !== 'object') {
        return { candidateId, stratum, hasPublicContent: false, rules: [], findings: [] };
    }

    for (const fieldName of PUBLIC_CONTENT_FIELDS) {
        const entries = getFieldStrings(pc, fieldName);
        for (const { field, text } of entries) {
            for (const [ruleCode, pattern] of Object.entries(RULE_PATTERNS)) {
                const match = pattern.exec(text);
                if (match) {
                    matchedRules.add(ruleCode);
                    findings.push({
                        rule: ruleCode,
                        field,
                        match: match[0]
                    });
                }
            }

            const ruleGHits = personalPredictionHits(text);
            if (ruleGHits.length > 0) {
                matchedRules.add('RULE_G_CERTAINTY');
                findings.push({
                    rule: 'RULE_G_CERTAINTY',
                    field,
                    match: ruleGHits.map((h) => `${h.kind}:${h.terms.join(',')}`).join('; ')
                });
            }
        }
    }

    const preconditionFindings = checkPreconditionDropped({
        conditionVi: pc.conditionVi,
        priorConditionVi: options.priorConditionVi ?? null,
        requiredConditionTokens: options.requiredConditionTokens ?? null,
        hasSourceCondition: options.hasSourceCondition ?? false,
        cohostStarIds: pc.cohostStarIds
    });
    for (const finding of preconditionFindings) {
        matchedRules.add('PRECONDITION_DROPPED');
        findings.push(finding);
    }

    return {
        candidateId,
        stratum,
        hasPublicContent: true,
        rules: [...matchedRules].sort(),
        findings
    };
}

function summarizeRatios(ratios) {
    if (ratios.length === 0) {
        return { count: 0, mean: 0, median: 0, p90: 0, max: 0 };
    }
    const sorted = [...ratios].sort((a, b) => a - b);
    const sum = sorted.reduce((acc, value) => acc + value, 0);
    const median = sorted[Math.floor(sorted.length / 2)];
    const p90 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))];
    const max = sorted[sorted.length - 1];
    const round = (n) => Number(n.toFixed(2));
    return {
        count: sorted.length,
        mean: round(sum / sorted.length),
        median: round(median),
        p90: round(p90),
        max: round(max)
    };
}

export function computeMetrics(releasedCandidates) {
    const strataBuckets = {
        MAJ_EXP: [],
        SUP_EXP: [],
        LEVEL_C: [],
        FORMATION: []
    };

    for (const candidate of releasedCandidates) {
        const stratum = classifyStratum(candidate);
        strataBuckets[stratum].push(candidate);
    }

    const crossPalaceSimilarity = {
        threshold: CROSS_PALACE_DICE_THRESHOLD,
        strata: {}
    };

    for (const stratum of ['MAJ_EXP', 'SUP_EXP', 'LEVEL_C']) {
        const byStar = new Map();
        for (const candidate of strataBuckets[stratum]) {
            const starId = candidate?.publicContent?.starId;
            if (!starId) continue;
            if (!byStar.has(starId)) byStar.set(starId, []);
            byStar.get(starId).push(candidate);
        }

        let pairsAboveThreshold = 0;
        const samplePairs = [];

        for (const [starId, list] of byStar) {
            const normalized = list.map((candidate) => ({
                candidateId: candidate.candidateId,
                palace: candidate.publicContent.palace,
                text: normalizeForComparison((candidate.publicContent.paragraphs || []).join(' '))
            }));
            for (let i = 0; i < normalized.length; i += 1) {
                for (let j = i + 1; j < normalized.length; j += 1) {
                    const a = normalized[i];
                    const b = normalized[j];
                    if (a.palace === b.palace) continue;
                    const dice = textSimilarity(a.text, b.text);
                    if (dice >= CROSS_PALACE_DICE_THRESHOLD) {
                        pairsAboveThreshold += 1;
                        if (samplePairs.length < 5) {
                            samplePairs.push({
                                starId,
                                palaceA: a.palace,
                                palaceB: b.palace,
                                dice: Number(dice.toFixed(3))
                            });
                        }
                    }
                }
            }
        }

        crossPalaceSimilarity.strata[stratum] = {
            units: strataBuckets[stratum].length,
            pairsAboveThreshold,
            samplePairs
        };
    }

    const disclosureToBodyRatio = {
        disclosureFields: [...DISCLOSURE_FIELDS],
        strata: {}
    };

    for (const stratum of ['MAJ_EXP', 'SUP_EXP', 'LEVEL_C', 'FORMATION']) {
        const ratios = strataBuckets[stratum]
            .map((candidate) => {
                const pc = candidate?.publicContent;
                if (!pc) return null;
                const bodyWords = countWords(Array.isArray(pc.paragraphs) ? pc.paragraphs.join(' ') : '');
                if (bodyWords === 0) return null;
                const disclosureWords = DISCLOSURE_FIELDS.reduce(
                    (sum, field) => sum + countWords(pc[field]),
                    0
                );
                return disclosureWords / bodyWords;
            })
            .filter((value) => value !== null);

        disclosureToBodyRatio.strata[stratum] = summarizeRatios(ratios);
    }

    return { crossPalaceSimilarity, disclosureToBodyRatio };
}

export function evaluateV3ProseHygiene(
    releaseDoc,
    {
        mode = 'check',
        strict = false,
        allowlist = BASELINE_OFFENDER_ALLOWLIST,
        priorConditions = null
    } = {}
) {
    const effectiveMode = strict ? 'strict' : mode;
    if (!Array.isArray(releaseDoc?.candidates)) {
        throw new Error('Invalid release document: missing candidates array');
    }
    const candidates = releaseDoc.candidates;
    const released = candidates.filter((c) => c?.publication === 'released');
    const withheld = candidates.filter((c) => c?.publication !== 'released');

    const ruleBreakdown = Object.fromEntries(RULE_CODES.map((code) => [code, 0]));
    const offenders = [];
    const offenderMap = new Map();

    for (const candidate of released) {
        const priorInfo = priorConditions && candidate?.candidateId
            ? priorConditions[candidate.candidateId]
            : null;
        const scanOptions = typeof priorInfo === 'string'
            ? { priorConditionVi: priorInfo }
            : (priorInfo && typeof priorInfo === 'object' ? priorInfo : {});
        const result = scanCandidateProse(candidate, scanOptions);
        if (result.rules.length > 0) {
            offenders.push(result);
            offenderMap.set(result.candidateId, result);
            for (const rule of result.rules) {
                ruleBreakdown[rule] = (ruleBreakdown[rule] ?? 0) + 1;
            }
        }
    }

    offenders.sort((a, b) => a.candidateId.localeCompare(b.candidateId));

    const regressions = [];
    const cleanedAllowlistEntries = [];

    if (effectiveMode === 'check') {
        for (const offender of offenders) {
            const allowedRules = Object.hasOwn(allowlist, offender.candidateId)
                ? allowlist[offender.candidateId]
                : undefined;
            if (!allowedRules) {
                regressions.push({
                    candidateId: offender.candidateId,
                    kind: 'NEW_OFFENDER',
                    newRules: offender.rules
                });
                continue;
            }
            const allowedSet = new Set(allowedRules);
            const newRules = offender.rules.filter((rule) => !allowedSet.has(rule));
            if (newRules.length > 0) {
                regressions.push({
                    candidateId: offender.candidateId,
                    kind: 'NEW_RULE_ON_ALLOWLISTED',
                    newRules
                });
            }
        }

        for (const [candidateId, allowedRules] of Object.entries(allowlist)) {
            const current = offenderMap.get(candidateId);
            if (!current) {
                cleanedAllowlistEntries.push({
                    candidateId,
                    kind: 'UNIT_CLEAN',
                    resolvedRules: [...allowedRules].sort()
                });
                continue;
            }
            const currentSet = new Set(current.rules);
            const resolvedRules = allowedRules.filter((rule) => !currentSet.has(rule)).sort();
            if (resolvedRules.length > 0) {
                cleanedAllowlistEntries.push({
                    candidateId,
                    kind: 'RULES_REDUCED',
                    resolvedRules
                });
            }
        }

        cleanedAllowlistEntries.sort((a, b) => a.candidateId.localeCompare(b.candidateId));
    }

    const withheldScans = withheld
        .filter((c) => c?.publicContent && typeof c.publicContent === 'object')
        .map((c) => scanCandidateProse(c));
    const withheldSummary = {
        total: withheld.length,
        withPublicContent: withheldScans.length,
        withoutPublicContent: withheld.length - withheldScans.length,
        offendersWithPublicContent: withheldScans.filter((r) => r.rules.length > 0).length
    };

    const metrics = computeMetrics(released);
    const ok = effectiveMode === 'strict'
        ? offenders.length === 0
        : regressions.length === 0;

    return {
        ok,
        exitCode: ok ? 0 : 1,
        mode: effectiveMode,
        counts: {
            totalCandidates: candidates.length,
            released: released.length,
            withheld: withheld.length,
            offendingUnits: offenders.length,
            allowlistedUnits: Object.keys(allowlist).length,
            regressions: regressions.length,
            cleanedAllowlistEntries: cleanedAllowlistEntries.length
        },
        ruleBreakdown,
        offenders,
        regressions,
        cleanedAllowlistEntries,
        metrics,
        withheldSummary
    };
}

export function formatReport(result) {
    const lines = [];
    lines.push(
        `V3 prose hygiene (${result.mode}): ${result.ok ? 'PASS' : 'FAIL'} ` +
        `— released=${result.counts.released}, offenders=${result.counts.offendingUnits}, ` +
        `withheld=${result.counts.withheld} (${result.withheldSummary.withPublicContent} with publicContent)`
    );
    const ruleParts = RULE_CODES.map((code) => `${code}=${result.ruleBreakdown[code] ?? 0}`);
    lines.push(`Rules: ${ruleParts.join(', ')}`);

    const cp = result.metrics.crossPalaceSimilarity;
    lines.push(
        `Cross-palace bigram Dice >= ${cp.threshold} (informational): ` +
        ['MAJ_EXP', 'SUP_EXP', 'LEVEL_C']
            .map((s) => `${s}=${cp.strata[s].pairsAboveThreshold} pairs/${cp.strata[s].units} units`)
            .join(', ')
    );

    const dr = result.metrics.disclosureToBodyRatio;
    lines.push(
        'Disclosure-to-body word ratio (median/p90): ' +
        ['MAJ_EXP', 'SUP_EXP', 'LEVEL_C', 'FORMATION']
            .map((s) => `${s}=${dr.strata[s].median}/${dr.strata[s].p90}`)
            .join(', ')
    );

    if (result.mode === 'check' && result.regressions.length > 0) {
        lines.push(`Regressions (${result.regressions.length}):`);
        for (const reg of result.regressions) {
            lines.push(`  - ${reg.candidateId} [${reg.kind}]: ${reg.newRules.join(', ')}`);
        }
    }

    if (result.mode === 'check' && result.cleanedAllowlistEntries.length > 0) {
        lines.push(
            `SHRINK PROMPT: ${result.cleanedAllowlistEntries.length} allowlisted unit(s) improved — shrink BASELINE_OFFENDER_ALLOWLIST:`
        );
        for (const entry of result.cleanedAllowlistEntries) {
            lines.push(`  - ${entry.candidateId} [${entry.kind}]: ${entry.resolvedRules.join(', ')}`);
        }
    }

    if (result.mode === 'strict' && result.offenders.length > 0) {
        lines.push(`Strict offenders (${result.offenders.length}):`);
        for (const offender of result.offenders) {
            lines.push(`  - ${offender.candidateId}: ${offender.rules.join(', ')}`);
        }
    }

    return `${lines.join('\n')}\n`;
}

export function parseArgs(argv) {
    const args = {
        mode: 'check',
        strict: false,
        json: false,
        releasePath: DEFAULT_RELEASE_PATH
    };

    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (arg === '--check') {
            args.mode = 'check';
            args.strict = false;
        } else if (arg === '--strict') {
            args.mode = 'strict';
            args.strict = true;
        } else if (arg === '--json') {
            args.json = true;
        } else if (arg === '--release') {
            const next = argv[i + 1];
            if (!next) throw new Error('Missing value for --release');
            args.releasePath = path.resolve(next);
            i += 1;
        } else {
            throw new Error(`Unknown argument: ${arg}`);
        }
    }

    return args;
}

export function main(argv = process.argv.slice(2)) {
    const args = parseArgs(argv);
    const releaseDoc = JSON.parse(fs.readFileSync(args.releasePath, 'utf8'));
    const result = evaluateV3ProseHygiene(releaseDoc, {
        mode: args.mode,
        strict: args.strict
    });

    if (args.json) {
        process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else {
        process.stdout.write(formatReport(result));
    }

    return result.exitCode;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    try {
        process.exitCode = main();
    } catch (error) {
        process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
        process.exitCode = 1;
    }
}

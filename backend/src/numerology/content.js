import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { URL as NodeURL } from 'node:url';

// Exact bytes reviewed in docs/numerology/reviews/CONTENT_1_2_1_REVIEW.md.
// A new release needs its own review and pins; these are not source certification.
const REVIEWED = Object.freeze({
    version: '1.2.1', evidenceId: 'editorial-content-1.2.1-2026-11-21',
    catalog: '3a5cfb4fe2d1f3d653aa95732e3fd5d6e9fe6067ff921e4d939594c2035c45ad',
    stage: 'c9b8ba747f1f3daae9a587d3b54bd5495258da06931d82b1201d6d245b2e9fa2',
    // Integrity pin for the current attribution manifest, not a source review.
    sources: '45fc0fe1852866b0211132d2d8f182f040f515f2b41048bfbec69f8994bc0104'
});
const catalogPath = new NodeURL('./data/catalog.vi.json', import.meta.url);
const stagePath = new NodeURL('./data/stageCopy.vi.json', import.meta.url);
const sourcePath = new NodeURL('./data/sources.json', import.meta.url);
let defaultStage;

export const CONTENT_METRICS = ['lifePath', 'birthday', 'attitude', 'expression', 'soulUrge', 'personality', 'maturity', 'personalYear', 'personalMonth', 'personalDay', 'p1', 'p2', 'p3', 'p4', 'challenge'];
export function supportedMeaningValue(metricId, value) {
    if (!CONTENT_METRICS.includes(metricId) || !Number.isInteger(value)) return false;
    if (metricId === 'challenge') return value >= 1 && value <= 8;
    const singleOnly = ['attitude', 'personalYear', 'personalMonth', 'personalDay'].includes(metricId);
    if (value >= 1 && value <= 9) return true;
    if (singleOnly) return false;
    if (value === 11 || value === 22) return true;
    return value === 33 && ['lifePath', 'expression', 'soulUrge', 'personality', 'maturity'].includes(metricId);
}
const requireValid = condition => { if (!condition) throw new TypeError('Invalid numerology content catalog'); };
const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 1500;
const shape = (object, keys) => object !== null && typeof object === 'object' && !Array.isArray(object)
    && Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object, key));
const strings = value => Array.isArray(value) && value.length > 0 && value.length <= 12 && value.every(text);

// Structural factory for tests and the verified loader; production uses only
// loadReviewedContentStore, not this factory directly.
export function createContentStore(catalogInput, sourceInput, stageCopy = defaultStage) {
    const catalog = structuredClone(catalogInput), manifest = structuredClone(sourceInput);
    for (const [id, context] of Object.entries(stageCopy.contexts)) if (!catalog.contexts[id]) catalog.contexts[id] = structuredClone(context);
    requireValid(shape(catalog, ['version', 'locale', 'profileId', 'compatibleProfileVersions', 'review', 'themes', 'contexts']));
    requireValid(/^\d+\.\d+\.\d+$/.test(catalog.version) && catalog.locale === 'vi-VN' && catalog.profileId === 'pythagorean-vn-v1' && strings(catalog.compatibleProfileVersions));
    requireValid(shape(catalog.review, ['status', 'approvedForPublic', 'reviewerRole', 'evidenceId']));
    requireValid(['pending', 'editorial_reviewed'].includes(catalog.review.status) && typeof catalog.review.approvedForPublic === 'boolean');
    requireValid(!catalog.review.approvedForPublic || (catalog.review.status === 'editorial_reviewed' && catalog.review.reviewerRole === 'independent_editorial_reviewer' && text(catalog.review.evidenceId)));
    requireValid(shape(manifest, ['version', 'sources']) && text(manifest.version) && Array.isArray(manifest.sources) && manifest.sources.length > 0 && manifest.sources.length <= 12);
    const sources = new Map();
    for (const source of manifest.sources) {
        requireValid(shape(source, ['id', 'title', 'authors', 'evidenceClass', 'status', 'locator', 'revision', 'fingerprint', 'license', 'supportedValues', 'relationship', 'expertVerified', 'bookVerified']));
        requireValid(text(source.id) && !sources.has(source.id) && text(source.title) && strings(source.authors) && text(source.license));
        requireValid(source.evidenceClass === 'community_reference' && ['reference_checked', 'unreviewed'].includes(source.status) && source.relationship === 'general_number_theme');
        requireValid(source.expertVerified === false && source.bookVerified === false && /^[a-f0-9]{40}$/.test(source.revision) && /^sha256:[a-f0-9]{64}$/.test(source.fingerprint));
        const locator = new NodeURL(source.locator);
        requireValid(locator.protocol === 'https:' && locator.hostname === 'github.com' && !locator.username && !locator.password && !locator.search && !locator.hash && locator.pathname.includes(`/blob/${source.revision}/`));
        requireValid(Array.isArray(source.supportedValues) && source.supportedValues.length > 0 && source.supportedValues.length <= 12 && new Set(source.supportedValues).size === source.supportedValues.length && source.supportedValues.every(value => [1,2,3,4,5,6,7,8,9,11,22,33].includes(value)));
        sources.set(source.id, source);
    }
    requireValid(catalog.themes !== null && typeof catalog.themes === 'object' && !Array.isArray(catalog.themes) && Object.keys(catalog.themes).length > 0 && Object.keys(catalog.themes).length <= 12);
    for (const [value, theme] of Object.entries(catalog.themes)) {
        requireValid(/^(?:[1-9]|11|22|33)$/.test(value) && shape(theme, ['title', 'body', 'prompt', 'sourceId', 'sourceSection']));
        requireValid([theme.title, theme.body, theme.prompt].every(text) && theme.sourceSection === `destiny.${value}` && sources.get(theme.sourceId)?.supportedValues.includes(Number(value)));
    }
    requireValid(catalog.contexts !== null && typeof catalog.contexts === 'object' && !Array.isArray(catalog.contexts) && Object.keys(catalog.contexts).length > 0 && Object.keys(catalog.contexts).length <= CONTENT_METRICS.length);
    const entries = new Map();
    const readingTexts = [];
    for (const [metricId, context] of Object.entries(catalog.contexts)) {
        requireValid(CONTENT_METRICS.includes(metricId) && shape(context, ['label', 'opening', 'application', 'prompt', 'values', 'readings']) && [context.label, context.opening, context.application, context.prompt].every(text));
        requireValid(Array.isArray(context.values) && context.values.length > 0 && context.values.length <= 12 && new Set(context.values).size === context.values.length);
        requireValid(context.readings !== null && typeof context.readings === 'object' && !Array.isArray(context.readings) && Object.keys(context.readings).length === context.values.length);
        for (const value of context.values) {
            requireValid(supportedMeaningValue(metricId, value) && catalog.themes[value]);
            const theme = catalog.themes[value], source = sources.get(theme.sourceId);
            const reading = context.readings[String(value)];
            requireValid(text(reading) && reading !== theme.body && !readingTexts.includes(reading) && !entries.has(`${metricId}/${value}`));
            readingTexts.push(reading);
            entries.set(`${metricId}/${value}`, {
                contentId: `${metricId}-${value}-vi-v2`, metricId, value, kind: 'original_editorial',
                title: `${context.label} ${value} · ${theme.title}`, brief: `${context.opening} ${reading}`, detail: theme.body,
                summary: `${context.opening} ${reading} ${theme.body}`,
                reflectionPrompts: [context.prompt, theme.prompt], limitations: [context.application, 'Góc nhìn biểu tượng để suy ngẫm; không phải kết luận khoa học hoặc dự báo.'],
                sourceReferences: [{ id: source.id, title: source.title, url: source.locator, evidenceClass: source.evidenceClass, relationship: source.relationship, section: theme.sourceSection }],
                reviewStatus: 'editorial_reviewed', evidenceStatus: 'community_reference', expertVerified: false
            });
        }
    }
    requireValid(readingTexts.length === entries.size);
    const reviewed = catalog.review.status === 'editorial_reviewed' && catalog.review.approvedForPublic && [...sources.values()].every(source => source.status === 'reference_checked');
    const publishedVersion = reviewed ? catalog.version : null;
    return {
        contentVersion: publishedVersion,
        getMeaning(metricId, value, { profileId = catalog.profileId, profileVersion = '1.2.0', locale = catalog.locale } = {}) {
            const compatible = profileId === catalog.profileId && catalog.compatibleProfileVersions.includes(profileVersion) && locale === catalog.locale;
            const entry = entries.get(`${metricId}/${value}`);
            if (!reviewed || !compatible || !entry) return { meaning: null, meaningStatus: 'withheld', meaningReason: !compatible ? 'profile_mismatch' : !reviewed ? 'content_unreviewed' : 'source_unavailable' };
            return { meaning: structuredClone(entry), meaningStatus: 'experimental_editorial' };
        }
    };
}

// Read and hash the very bytes subsequently parsed. Failure withholds all
// editorial content while keeping the arithmetic API available.
export function loadReviewedContentStore(read = readFileSync) {
    const closed = { contentVersion: null, getMeaning: () => ({ meaning: null, meaningStatus: 'withheld', meaningReason: 'content_unreviewed' }) };
    try {
        const catalogBytes = read(catalogPath), stageBytes = read(stagePath), sourceBytes = read(sourcePath);
        const digest = bytes => createHash('sha256').update(bytes).digest('hex');
        if (digest(catalogBytes) !== REVIEWED.catalog || digest(stageBytes) !== REVIEWED.stage || digest(sourceBytes) !== REVIEWED.sources) return closed;
        const catalog = JSON.parse(catalogBytes.toString('utf8'));
        const stage = JSON.parse(stageBytes.toString('utf8'));
        if (catalog.version !== REVIEWED.version || catalog.review?.evidenceId !== REVIEWED.evidenceId) return closed;
        const store = createContentStore(catalog, JSON.parse(sourceBytes.toString('utf8')), stage);
        if (store.contentVersion !== REVIEWED.version) return closed;
        defaultStage = stage;
        return store;
    } catch {
        return closed;
    }
}

export const contentStore = loadReviewedContentStore();

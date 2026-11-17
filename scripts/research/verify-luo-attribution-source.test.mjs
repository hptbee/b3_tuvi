import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPECTED_BYTES, EXPECTED_SHA256, validateMetadata, verify } from './verify-luo-attribution-source.mjs';

test('refuses bytes that are not the pinned scholarly source', () => {
    assert.equal(verify(Buffer.from('not the observed PDF')), false);
    assert.equal(verify(Buffer.alloc(2105566)), false);
});

test('refuses to promote or unpin the research metadata', () => {
    const meta = { schema: 'b3.source-lead/1', sourceId: 'chen-chaoyin-luo-attribution-2021', sourceType: 'SECONDARY_SCHOLARSHIP', publisherUrl: 'https://chinese.ncku.edu.tw/var/file/142/1142/img/4253/7502.pdf', observedPdfSha256: EXPECTED_SHA256, observedPdfBytes: EXPECTED_BYTES, historicalEditionAuthentication: 'UNRESOLVED', redistributionRights: 'UNRESOLVED', publicationEligibility: 'BIBLIOGRAPHIC_RESEARCH_ONLY' };
    assert.equal(validateMetadata(meta), true);
    assert.throws(() => validateMetadata({ ...meta, historicalEditionAuthentication: 'AUTHENTICATED' }), /metadata mismatch/);
    assert.throws(() => validateMetadata({ ...meta, observedPdfSha256: 'changed' }), /metadata mismatch/);
});

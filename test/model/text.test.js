/**
 * Tests for the shared text, id and date checks.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { requireText, requirePositiveId, requireDate } = require('../../src/model/text');

describe('requireText', () => {
    it('returns the text without surrounding spaces', () => {
        assert.equal(requireText('  hello there  ', 'unused'), 'hello there');
    });

    it('throws the given message for missing, non-string or blank text', () => {
        for (const badValue of [undefined, null, 7, '', ' \n\t ']) {
            assert.throws(() => requireText(badValue, 'Text needed.'), { message: 'Text needed.' });
        }
    });
});

describe('requirePositiveId', () => {
    it('returns a positive whole number unchanged', () => {
        assert.equal(requirePositiveId(3, 'unused'), 3);
    });

    it('throws the given message for anything else', () => {
        for (const badValue of [0, -2, 1.5, NaN, '3', undefined]) {
            assert.throws(() => requirePositiveId(badValue, 'Bad id.'), { message: 'Bad id.' });
        }
    });
});

describe('requireDate', () => {
    it('returns a copy of a valid date', () => {
        const original = new Date('2026-12-04T12:00:00Z');
        const result = requireDate(original, 'unused');
        assert.equal(result.getTime(), original.getTime());
        assert.notEqual(result, original);
    });

    it('throws the given message for an invalid or missing date', () => {
        for (const badValue of [new Date('nonsense'), '2026-12-04', undefined]) {
            assert.throws(() => requireDate(badValue, 'Bad date.'), { message: 'Bad date.' });
        }
    });
});

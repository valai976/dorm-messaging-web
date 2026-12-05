/**
 * Tests for formatTimestamp.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { formatTimestamp } = require('../../src/model/timestamp');

describe('formatTimestamp', () => {
    it('shows the time in US Eastern time regardless of the server time zone', () => {
        assert.equal(formatTimestamp(new Date('2026-12-05T04:03:00Z')), 'Dec 4, 2026, 11:03 PM');
        assert.equal(formatTimestamp(new Date('2026-07-04T16:30:00Z')), 'Jul 4, 2026, 12:30 PM');
    });

    it('rejects a missing or invalid date', () => {
        assert.throws(() => formatTimestamp(undefined), /valid date is required/);
        assert.throws(() => formatTimestamp(new Date('nope')), /valid date is required/);
    });
});

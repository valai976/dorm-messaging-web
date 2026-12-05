/**
 * Tests for Reply.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { Reply } = require('../../src/model/reply');

const POSTED_AT = new Date('2026-12-04T21:00:00Z');

describe('Reply', () => {
    describe('constructor', () => {
        it('stores the fields with content trimmed', () => {
            const reply = new Reply(2, 1, 'sam', '  Thanks!  ', POSTED_AT);
            assert.equal(reply.id, 2);
            assert.equal(reply.messageId, 1);
            assert.equal(reply.authorUsername, 'sam');
            assert.equal(reply.content, 'Thanks!');
        });

        it('rejects blank content', () => {
            assert.throws(() => new Reply(1, 1, 'sam', '', POSTED_AT), /Reply cannot be blank/);
        });

        it('rejects a bad id, message id, author or time', () => {
            assert.throws(() => new Reply(-1, 1, 'sam', 'Hi', POSTED_AT), /Reply ID/);
            assert.throws(() => new Reply(1, 0, 'sam', 'Hi', POSTED_AT), /message to reply to/);
            assert.throws(() => new Reply(1, 1, ' ', 'Hi', POSTED_AT), /author is required/);
            assert.throws(() => new Reply(1, 1, 'sam', 'Hi', null), /posting time/);
        });
    });

    describe('toJSON and fromJSON', () => {
        it('saves and restores a reply', () => {
            const original = new Reply(3, 1, 'sam', 'See you there', POSTED_AT);
            assert.deepEqual(Reply.fromJSON(JSON.parse(JSON.stringify(original))), original);
        });

        it('rejects missing saved data', () => {
            assert.throws(() => Reply.fromJSON(undefined), /Saved reply data is required/);
        });
    });
});

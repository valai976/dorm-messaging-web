/**
 * Tests for Message.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { Message } = require('../../src/model/message');

const POSTED_AT = new Date('2026-12-04T20:00:00Z');

describe('Message', () => {
    describe('constructor', () => {
        it('stores the fields with content trimmed', () => {
            const message = new Message(1, 'alex', 'north-hall', '  Laundry room is open  ', POSTED_AT);
            assert.equal(message.id, 1);
            assert.equal(message.authorUsername, 'alex');
            assert.equal(message.dormId, 'north-hall');
            assert.equal(message.content, 'Laundry room is open');
            assert.equal(message.postedAt.getTime(), POSTED_AT.getTime());
        });

        it('rejects blank content', () => {
            assert.throws(() => new Message(1, 'alex', 'north-hall', '   ', POSTED_AT), /Message cannot be blank/);
        });

        it('rejects a bad id, author, dorm or time', () => {
            assert.throws(() => new Message(0, 'alex', 'north-hall', 'Hi', POSTED_AT), /Message ID/);
            assert.throws(() => new Message(1, '', 'north-hall', 'Hi', POSTED_AT), /author is required/);
            assert.throws(() => new Message(1, 'alex', 'west-hall', 'Hi', POSTED_AT), /choose a dorm/);
            assert.throws(() => new Message(1, 'alex', 'north-hall', 'Hi', 'today'), /posting time/);
        });

        it('makes the message read-only', () => {
            const message = new Message(1, 'alex', 'north-hall', 'Hi', POSTED_AT);
            assert.throws(() => {
                'use strict';
                message.content = 'changed';
            }, TypeError);
        });
    });

    describe('toJSON and fromJSON', () => {
        it('saves and restores a message', () => {
            const original = new Message(4, 'alex', 'east-hall', 'Fire drill at 3', POSTED_AT);
            const saved = JSON.parse(JSON.stringify(original));
            assert.equal(saved.postedAt, '2026-12-04T20:00:00.000Z');
            assert.deepEqual(Message.fromJSON(saved), original);
        });

        it('rejects missing or invalid saved data', () => {
            assert.throws(() => Message.fromJSON(null), /Saved message data is required/);
            assert.throws(() => Message.fromJSON({ id: 1, authorUsername: 'alex', dormId: 'north-hall',
                content: 'Hi', postedAt: 'not a date' }), /posting time/);
        });
    });
});

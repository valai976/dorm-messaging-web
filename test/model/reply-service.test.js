/**
 * Tests for ReplyService, using in-memory stores and a fixed clock.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { MessageService } = require('../../src/model/message-service');
const { ReplyService } = require('../../src/model/reply-service');

/**
 * Creates a store that keeps data in memory and counts saves.
 *
 * @param {*} initialData what load() returns before anything is saved
 * @returns {{load: function(*): *, save: function(*): void, saveCount: number, data: *}} the fake store
 */
function createMemoryStore(initialData) {
    return {
        data: initialData,
        saveCount: 0,
        load(defaultValue) {
            return this.data === undefined ? defaultValue : this.data;
        },
        save(data) {
            this.data = JSON.parse(JSON.stringify(data));
            this.saveCount += 1;
        },
    };
}

/**
 * Creates a clock that returns times one minute apart, starting at a fixed time.
 *
 * @returns {function(): Date} the clock
 */
function createTickingClock() {
    let minutes = 0;
    return () => new Date(Date.UTC(2026, 11, 4, 20, minutes++));
}

describe('ReplyService', () => {
    let messageService;
    let message;
    let replyStore;
    let replyService;

    beforeEach(() => {
        messageService = new MessageService(createMemoryStore(undefined), createTickingClock());
        message = messageService.postMessage('alex', 'north-hall', 'Anyone have a ladder?');
        replyStore = createMemoryStore(undefined);
        replyService = new ReplyService(replyStore, messageService, createTickingClock());
    });

    describe('constructor', () => {
        it('rejects a missing store, message service or clock, or saved data that is not a list', () => {
            assert.throws(() => new ReplyService(null, messageService), /store with load and save/);
            assert.throws(() => new ReplyService(createMemoryStore(undefined), {}), /message service is required/);
            assert.throws(() => new ReplyService(createMemoryStore(undefined), null), /message service is required/);
            assert.throws(() => new ReplyService(createMemoryStore(undefined), messageService, 5), /clock must be a function/);
            assert.throws(() => new ReplyService(createMemoryStore('x'), messageService), /must be a list/);
        });

        it('loads replies saved by an earlier service', () => {
            replyService.postReply('sam', 'north-hall', message.id, 'I do');
            const reloaded = new ReplyService(replyStore, messageService);
            assert.equal(reloaded.getReplies(message.id)[0].content, 'I do');
        });
    });

    describe('postReply', () => {
        it('adds and saves a reply to a message in the dorm', () => {
            const reply = replyService.postReply('sam', 'north-hall', message.id, '  I do, room 204  ');
            assert.equal(reply.id, 1);
            assert.equal(reply.messageId, message.id);
            assert.equal(reply.content, 'I do, room 204');
            assert.equal(replyStore.saveCount, 1);
        });

        it('rejects a blank reply without saving', () => {
            assert.throws(() => replyService.postReply('sam', 'north-hall', message.id, ''), /Reply cannot be blank/);
            assert.equal(replyStore.saveCount, 0);
        });

        it('rejects a reply to a message in another dorm or one that does not exist', () => {
            assert.throws(() => replyService.postReply('sam', 'south-hall', message.id, 'Hi'), /Message not found/);
            assert.throws(() => replyService.postReply('sam', 'north-hall', 42, 'Hi'), /Message not found/);
            assert.equal(replyStore.saveCount, 0);
        });

        it('uses the real time when no clock is given', () => {
            const before = Date.now();
            const service = new ReplyService(createMemoryStore(undefined), messageService);
            assert.ok(service.postReply('sam', 'north-hall', message.id, 'Hi').postedAt.getTime() >= before);
        });
    });

    describe('getReplies and countReplies', () => {
        it('lists a message\'s replies oldest first and counts them', () => {
            const other = messageService.postMessage('kim', 'north-hall', 'Other message');
            replyService.postReply('sam', 'north-hall', message.id, 'First');
            replyService.postReply('kim', 'north-hall', other.id, 'Elsewhere');
            replyService.postReply('lee', 'north-hall', message.id, 'Second');

            assert.deepEqual(replyService.getReplies(message.id).map((reply) => reply.content), ['First', 'Second']);
            assert.equal(replyService.countReplies(message.id), 2);
            assert.equal(replyService.countReplies(other.id), 1);
        });

        it('orders replies posted at the same moment by id', () => {
            const service = new ReplyService(createMemoryStore(undefined), messageService,
                () => new Date('2026-12-04T20:00:00Z'));
            service.postReply('sam', 'north-hall', message.id, 'A');
            service.postReply('sam', 'north-hall', message.id, 'B');
            assert.deepEqual(service.getReplies(message.id).map((reply) => reply.content), ['A', 'B']);
        });

        it('returns no replies for a message nobody has answered', () => {
            assert.deepEqual(replyService.getReplies(message.id), []);
            assert.equal(replyService.countReplies(message.id), 0);
        });
    });
});

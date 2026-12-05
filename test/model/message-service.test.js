/**
 * Tests for MessageService, using an in-memory store and a fixed clock.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { MessageService } = require('../../src/model/message-service');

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

describe('MessageService', () => {
    describe('constructor', () => {
        it('rejects a missing store, a bad clock or saved data that is not a list', () => {
            assert.throws(() => new MessageService(null), /store with load and save/);
            assert.throws(() => new MessageService(createMemoryStore(undefined), 'now'), /clock must be a function/);
            assert.throws(() => new MessageService(createMemoryStore({})), /must be a list/);
        });

        it('loads messages saved by an earlier service', () => {
            const store = createMemoryStore(undefined);
            new MessageService(store, createTickingClock()).postMessage('alex', 'north-hall', 'Hello');
            const reloaded = new MessageService(store);
            assert.equal(reloaded.getMessagesForDorm('north-hall')[0].content, 'Hello');
        });

        it('uses the real time when no clock is given', () => {
            const before = Date.now();
            const message = new MessageService(createMemoryStore(undefined)).postMessage('alex', 'north-hall', 'Hi');
            assert.ok(message.postedAt.getTime() >= before);
        });
    });

    describe('postMessage', () => {
        it('stamps the message with the clock time and saves it', () => {
            const store = createMemoryStore(undefined);
            const message = new MessageService(store, () => new Date('2026-12-04T22:00:00Z'))
                .postMessage('alex', 'north-hall', 'Quiet hours start at 11');
            assert.equal(message.id, 1);
            assert.equal(message.postedAt.toISOString(), '2026-12-04T22:00:00.000Z');
            assert.equal(store.saveCount, 1);
            assert.equal(store.data[0].content, 'Quiet hours start at 11');
        });

        it('gives each message the next id', () => {
            const service = new MessageService(createMemoryStore(undefined), createTickingClock());
            service.postMessage('alex', 'north-hall', 'First');
            assert.equal(service.postMessage('sam', 'south-hall', 'Second').id, 2);
        });

        it('rejects a blank message without saving', () => {
            const store = createMemoryStore(undefined);
            const service = new MessageService(store, createTickingClock());
            assert.throws(() => service.postMessage('alex', 'north-hall', '  '), /Message cannot be blank/);
            assert.equal(store.saveCount, 0);
            assert.equal(service.getMessagesForDorm('north-hall').length, 0);
        });
    });

    describe('getMessagesForDorm', () => {
        it('returns only that dorm\'s messages, newest first', () => {
            const service = new MessageService(createMemoryStore(undefined), createTickingClock());
            service.postMessage('alex', 'north-hall', 'Older');
            service.postMessage('sam', 'south-hall', 'Other dorm');
            service.postMessage('kim', 'north-hall', 'Newer');
            assert.deepEqual(service.getMessagesForDorm('north-hall').map((m) => m.content), ['Newer', 'Older']);
        });

        it('orders messages posted at the same moment by id, newest first', () => {
            const service = new MessageService(createMemoryStore(undefined), () => new Date('2026-12-04T20:00:00Z'));
            service.postMessage('alex', 'north-hall', 'A');
            service.postMessage('alex', 'north-hall', 'B');
            assert.deepEqual(service.getMessagesForDorm('north-hall').map((m) => m.content), ['B', 'A']);
        });

        it('returns an empty list for a dorm with no messages', () => {
            assert.deepEqual(new MessageService(createMemoryStore(undefined)).getMessagesForDorm('east-hall'), []);
        });

        it('rejects an unknown dorm', () => {
            assert.throws(() => new MessageService(createMemoryStore(undefined)).getMessagesForDorm('west-hall'),
                /choose a dorm/);
        });
    });

    describe('getMessageInDorm', () => {
        it('finds a message in the given dorm', () => {
            const service = new MessageService(createMemoryStore(undefined), createTickingClock());
            const message = service.postMessage('alex', 'north-hall', 'Hi');
            assert.equal(service.getMessageInDorm(message.id, 'north-hall'), message);
        });

        it('hides messages from other dorms and unknown ids', () => {
            const service = new MessageService(createMemoryStore(undefined), createTickingClock());
            service.postMessage('alex', 'north-hall', 'Hi');
            assert.throws(() => service.getMessageInDorm(1, 'south-hall'), /Message not found/);
            assert.throws(() => service.getMessageInDorm(99, 'north-hall'), /Message not found/);
            assert.throws(() => service.getMessageInDorm(NaN, 'north-hall'), /Message not found/);
        });
    });
});

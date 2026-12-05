/**
 * Tests for AccountService, using an in-memory store in place of a file.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { AccountService } = require('../../src/model/account-service');
const { LOGIN_FAILED_MESSAGE } = require('../../src/model/account-registry');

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

describe('AccountService', () => {
    describe('constructor', () => {
        it('rejects a missing store or one without load and save', () => {
            assert.throws(() => new AccountService(null), /store with load and save/);
            assert.throws(() => new AccountService({ load() {} }), /store with load and save/);
            assert.throws(() => new AccountService({ save() {} }), /store with load and save/);
        });

        it('starts empty when nothing has been saved', () => {
            const service = new AccountService(createMemoryStore(undefined));
            assert.equal(service.registry.getAccounts().length, 0);
        });

        it('loads accounts saved by an earlier service', () => {
            const store = createMemoryStore(undefined);
            new AccountService(store).register('alex', 'secret123', 'secret123');

            const reloaded = new AccountService(store);
            assert.equal(reloaded.login('alex', 'secret123').username, 'alex');
        });
    });

    describe('register', () => {
        it('creates the account and saves it', () => {
            const store = createMemoryStore(undefined);
            const account = new AccountService(store).register('alex', 'secret123', 'secret123');
            assert.equal(account.username, 'alex');
            assert.equal(store.saveCount, 1);
            assert.equal(store.data[0].username, 'alex');
        });

        it('rejects passwords that do not match without saving', () => {
            const store = createMemoryStore(undefined);
            const service = new AccountService(store);
            assert.throws(() => service.register('alex', 'secret123', 'secret124'), /Passwords do not match/);
            assert.equal(store.saveCount, 0);
        });

        it('rejects a duplicate username without saving again', () => {
            const store = createMemoryStore(undefined);
            const service = new AccountService(store);
            service.register('alex', 'secret123', 'secret123');
            assert.throws(() => service.register('alex', 'other456', 'other456'), /already registered/);
            assert.equal(store.saveCount, 1);
        });

        it('rejects a blank username or password', () => {
            const service = new AccountService(createMemoryStore(undefined));
            assert.throws(() => service.register(' ', 'secret123', 'secret123'), /Username is required/);
            assert.throws(() => service.register('alex', '', ''), /Password is required/);
        });
    });

    describe('login', () => {
        it('returns the account for correct credentials and rejects wrong ones', () => {
            const service = new AccountService(createMemoryStore(undefined));
            service.register('alex', 'secret123', 'secret123');
            assert.equal(service.login('alex', 'secret123').username, 'alex');
            assert.throws(() => service.login('alex', 'wrong'), { message: LOGIN_FAILED_MESSAGE });
        });
    });
});

/**
 * Tests for AccountRegistry.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { AccountRegistry, LOGIN_FAILED_MESSAGE } = require('../../src/model/account-registry');
const { Account } = require('../../src/model/account');

describe('AccountRegistry', () => {
    describe('register', () => {
        it('assigns increasing ids starting at 1', () => {
            const registry = new AccountRegistry();
            assert.equal(registry.register('alex', 'secret123').id, 1);
            assert.equal(registry.register('sam', 'secret123').id, 2);
        });

        it('makes the account findable by username', () => {
            const registry = new AccountRegistry();
            const account = registry.register('alex', 'secret123');
            assert.equal(registry.findByUsername('alex'), account);
            assert.equal(registry.findByUsername('  alex '), account);
        });

        it('rejects a duplicate username, including one with extra spaces', () => {
            const registry = new AccountRegistry();
            registry.register('alex', 'secret123');
            assert.throws(() => registry.register(' alex ', 'other456'), /already registered/);
            assert.equal(registry.getAccounts().length, 1);
        });

        it('rejects a blank username or password without adding an account', () => {
            const registry = new AccountRegistry();
            assert.throws(() => registry.register('', 'secret123'), /Username is required/);
            assert.throws(() => registry.register('alex', ''), /Password is required/);
            assert.equal(registry.getAccounts().length, 0);
        });
    });

    describe('login', () => {
        it('returns the account for the correct username and password', () => {
            const registry = new AccountRegistry();
            const account = registry.register('alex', 'secret123');
            assert.equal(registry.login('alex', 'secret123'), account);
        });

        it('gives the same error for a wrong password and an unknown username', () => {
            const registry = new AccountRegistry();
            registry.register('alex', 'secret123');
            assert.throws(() => registry.login('alex', 'wrong'), { message: LOGIN_FAILED_MESSAGE });
            assert.throws(() => registry.login('nobody', 'secret123'), { message: LOGIN_FAILED_MESSAGE });
            assert.throws(() => registry.login('', ''), { message: LOGIN_FAILED_MESSAGE });
        });
    });

    describe('findByUsername', () => {
        it('returns undefined for a missing, blank or unknown username', () => {
            const registry = new AccountRegistry();
            assert.equal(registry.findByUsername(undefined), undefined);
            assert.equal(registry.findByUsername('  '), undefined);
            assert.equal(registry.findByUsername('nobody'), undefined);
        });
    });

    describe('add', () => {
        it('rejects something that is not an Account', () => {
            assert.throws(() => new AccountRegistry().add({ id: 1, username: 'alex' }), /account is required/);
        });

        it('rejects a repeated account id', () => {
            const registry = new AccountRegistry();
            registry.add(Account.create(5, 'alex', 'secret123'));
            assert.throws(() => registry.add(Account.create(5, 'sam', 'secret123')), /account ID is already registered/);
        });

        it('continues numbering after the largest existing id', () => {
            const registry = new AccountRegistry();
            registry.add(Account.create(5, 'alex', 'secret123'));
            assert.equal(registry.register('sam', 'secret123').id, 6);
        });
    });

    describe('getAccounts', () => {
        it('returns a copy that cannot change the registry', () => {
            const registry = new AccountRegistry();
            registry.register('alex', 'secret123');
            registry.getAccounts().pop();
            assert.equal(registry.getAccounts().length, 1);
        });
    });

    describe('toJSON and fromJSON', () => {
        it('saves and restores every account', () => {
            const original = new AccountRegistry();
            original.register('alex', 'secret123');
            original.register('sam', 'other456');

            const restored = AccountRegistry.fromJSON(JSON.parse(JSON.stringify(original)));
            assert.deepEqual(restored.getAccounts().map((account) => account.username), ['alex', 'sam']);
            assert.equal(restored.login('sam', 'other456').id, 2);
        });

        it('rejects saved data that is not a list', () => {
            assert.throws(() => AccountRegistry.fromJSON({}), /must be a list/);
        });

        it('rejects saved data with a repeated username', () => {
            const account = Account.create(1, 'alex', 'secret123').toJSON();
            assert.throws(() => AccountRegistry.fromJSON([account, { ...account, id: 2 }]), /already registered/);
        });
    });
});

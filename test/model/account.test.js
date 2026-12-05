/**
 * Tests for Account.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { Account } = require('../../src/model/account');
const { PasswordCredential } = require('../../src/model/password-credential');

describe('Account', () => {
    describe('create', () => {
        it('stores the id and trimmed username', () => {
            const account = Account.create(1, '  alex  ', 'secret123');
            assert.equal(account.id, 1);
            assert.equal(account.username, 'alex');
        });

        it('checks passwords against the given password', () => {
            const account = Account.create(1, 'alex', 'secret123');
            assert.equal(account.matchesPassword('secret123'), true);
            assert.equal(account.matchesPassword('wrong'), false);
        });

        it('rejects an id that is not a positive whole number', () => {
            for (const badId of [0, -1, 1.5, '1', undefined]) {
                assert.throws(() => Account.create(badId, 'alex', 'secret123'), /positive whole number/);
            }
        });

        it('rejects a missing or blank username', () => {
            for (const badUsername of [undefined, null, '', '   ']) {
                assert.throws(() => Account.create(1, badUsername, 'secret123'), /Username is required/);
            }
        });

        it('rejects a blank password', () => {
            assert.throws(() => Account.create(1, 'alex', '  '), /Password is required/);
        });
    });

    describe('constructor', () => {
        it('rejects a credential that is not a PasswordCredential', () => {
            assert.throws(() => new Account(1, 'alex', 'secret123'), /password credential is required/);
        });

        it('makes the account read-only', () => {
            const account = new Account(1, 'alex', PasswordCredential.fromPassword('secret123'));
            assert.throws(() => {
                'use strict';
                account.username = 'sam';
            }, TypeError);
        });
    });

    describe('toJSON and fromJSON', () => {
        it('saves and restores an account without the plain-text password', () => {
            const original = Account.create(7, 'alex', 'secret123');
            const saved = JSON.parse(JSON.stringify(original));
            assert.equal(JSON.stringify(saved).includes('secret123'), false);

            const restored = Account.fromJSON(saved);
            assert.equal(restored.id, 7);
            assert.equal(restored.username, 'alex');
            assert.equal(restored.matchesPassword('secret123'), true);
        });

        it('rejects missing saved data', () => {
            assert.throws(() => Account.fromJSON(null), /Saved account data is required/);
            assert.throws(() => Account.fromJSON('alex'), /Saved account data is required/);
        });
    });
});

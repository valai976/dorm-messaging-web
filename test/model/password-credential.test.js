/**
 * Tests for PasswordCredential.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { PasswordCredential } = require('../../src/model/password-credential');

describe('PasswordCredential', () => {
    describe('fromPassword', () => {
        it('matches the original password', () => {
            const credential = PasswordCredential.fromPassword('secret123');
            assert.equal(credential.matches('secret123'), true);
        });

        it('does not match a different password', () => {
            const credential = PasswordCredential.fromPassword('secret123');
            assert.equal(credential.matches('secret124'), false);
        });

        it('does not store the plain-text password', () => {
            const credential = PasswordCredential.fromPassword('secret123');
            assert.equal(credential.encode().includes('secret123'), false);
        });

        it('uses a different salt each time', () => {
            const first = PasswordCredential.fromPassword('secret123');
            const second = PasswordCredential.fromPassword('secret123');
            assert.notEqual(first.encode(), second.encode());
        });

        it('rejects a missing, non-string or blank password', () => {
            for (const badPassword of [undefined, null, 42, '', '   ']) {
                assert.throws(() => PasswordCredential.fromPassword(badPassword), /Password is required/);
            }
        });
    });

    describe('matches', () => {
        it('returns false for a missing, non-string or blank candidate', () => {
            const credential = PasswordCredential.fromPassword('secret123');
            for (const badCandidate of [undefined, null, 42, '', '   ']) {
                assert.equal(credential.matches(badCandidate), false);
            }
        });
    });

    describe('encode and decode', () => {
        it('restores a credential that still matches the password', () => {
            const encoded = PasswordCredential.fromPassword('secret123').encode();
            const restored = PasswordCredential.decode(encoded);
            assert.equal(restored.matches('secret123'), true);
            assert.equal(restored.encode(), encoded);
        });

        it('rejects a missing saved credential', () => {
            assert.throws(() => PasswordCredential.decode(undefined), /saved credential is required/);
        });

        it('rejects the wrong format', () => {
            assert.throws(() => PasswordCredential.decode('abc'), /Invalid credential format/);
            assert.throws(() => PasswordCredential.decode('other:AAAA:BBBB'), /Invalid credential format/);
        });

        it('rejects a salt or hash of the wrong length', () => {
            assert.throws(() => PasswordCredential.decode('scrypt1:AAAA:AAAA'), /Salt must be 16 bytes/);
            const salt = Buffer.alloc(16).toString('base64');
            assert.throws(() => PasswordCredential.decode(`scrypt1:${salt}:AAAA`), /hash must be 32 bytes/);
        });
    });

    describe('constructor', () => {
        it('rejects values that are not Buffers', () => {
            assert.throws(() => new PasswordCredential('salt', Buffer.alloc(32)), /Salt must be 16 bytes/);
            assert.throws(() => new PasswordCredential(Buffer.alloc(16), 'hash'), /hash must be 32 bytes/);
        });
    });
});

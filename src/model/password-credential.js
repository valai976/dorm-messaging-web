/**
 * Salted, hashed password storage (ported from PasswordCredential.java in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const crypto = require('node:crypto');

const FORMAT_VERSION = 'scrypt1';
const SALT_BYTES = 16;
const HASH_BYTES = 32;

/**
 * A password stored as a random salt plus an scrypt hash, so the plain-text
 * password is never kept. Instances are immutable.
 */
class PasswordCredential {
    /**
     * Wraps an existing salt and hash. Use PasswordCredential.fromPassword to hash a
     * new password, or PasswordCredential.decode to restore a saved one.
     *
     * @param {Buffer} salt the 16-byte random salt
     * @param {Buffer} passwordHash the 32-byte scrypt hash of the password and salt
     * @throws {Error} if salt or passwordHash is not a Buffer of the expected length
     */
    constructor(salt, passwordHash) {
        if (!Buffer.isBuffer(salt) || salt.length !== SALT_BYTES) {
            throw new Error(`Salt must be ${SALT_BYTES} bytes.`);
        }
        if (!Buffer.isBuffer(passwordHash) || passwordHash.length !== HASH_BYTES) {
            throw new Error(`Password hash must be ${HASH_BYTES} bytes.`);
        }
        this.salt = Buffer.from(salt);
        this.passwordHash = Buffer.from(passwordHash);
        Object.freeze(this);
    }

    /**
     * Hashes a new password with a fresh random salt.
     *
     * @param {string} password the plain-text password; must contain a non-space character
     * @returns {PasswordCredential} the credential for that password
     * @throws {Error} if password is missing, not a string, or blank
     */
    static fromPassword(password) {
        if (typeof password !== 'string' || password.trim() === '') {
            throw new Error('Password is required.');
        }
        const salt = crypto.randomBytes(SALT_BYTES);
        return new PasswordCredential(salt, hashPassword(password, salt));
    }

    /**
     * Checks whether a candidate password is the one this credential was made from.
     * Uses a constant-time comparison so timing does not leak how close a guess is.
     *
     * @param {string} candidate the password to check
     * @returns {boolean} true if candidate matches; false if it does not, or if it is missing or blank
     */
    matches(candidate) {
        if (typeof candidate !== 'string' || candidate.trim() === '') {
            return false;
        }
        return crypto.timingSafeEqual(this.passwordHash, hashPassword(candidate, this.salt));
    }

    /**
     * Converts this credential to a single string for saving to a file.
     *
     * @returns {string} "scrypt1:<base64 salt>:<base64 hash>"
     */
    encode() {
        return `${FORMAT_VERSION}:${this.salt.toString('base64')}:${this.passwordHash.toString('base64')}`;
    }

    /**
     * Restores a credential saved with encode().
     *
     * @param {string} encoded a string produced by encode()
     * @returns {PasswordCredential} the restored credential
     * @throws {Error} if encoded is missing, has the wrong format, or has a salt or hash of the wrong length
     */
    static decode(encoded) {
        if (typeof encoded !== 'string') {
            throw new Error('A saved credential is required.');
        }
        const parts = encoded.split(':');
        if (parts.length !== 3 || parts[0] !== FORMAT_VERSION) {
            throw new Error('Invalid credential format.');
        }
        return new PasswordCredential(Buffer.from(parts[1], 'base64'), Buffer.from(parts[2], 'base64'));
    }
}

/**
 * Hashes a password with the given salt using scrypt.
 *
 * @param {string} password the plain-text password
 * @param {Buffer} salt the salt to mix in
 * @returns {Buffer} the HASH_BYTES-long hash
 */
function hashPassword(password, salt) {
    return crypto.scryptSync(password, salt, HASH_BYTES);
}

module.exports = { PasswordCredential };

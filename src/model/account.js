/**
 * A resident's account (ported from Account.java in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { PasswordCredential } = require('./password-credential');

/**
 * A registered user: a positive id, a username and a hashed password.
 * Instances are immutable.
 */
class Account {
    /**
     * Creates an account from an existing credential. Use Account.create to make
     * an account from a plain-text password.
     *
     * @param {number} id the account's unique id; a positive whole number
     * @param {string} username the username; surrounding spaces are removed
     * @param {PasswordCredential} credential the hashed password
     * @throws {Error} if id is not a positive whole number, username is missing or blank,
     *     or credential is not a PasswordCredential
     */
    constructor(id, username, credential) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error('Account ID must be a positive whole number.');
        }
        if (typeof username !== 'string' || username.trim() === '') {
            throw new Error('Username is required.');
        }
        if (!(credential instanceof PasswordCredential)) {
            throw new Error('A password credential is required.');
        }
        this.id = id;
        this.username = username.trim();
        this.credential = credential;
        Object.freeze(this);
    }

    /**
     * Creates an account, hashing the given password.
     *
     * @param {number} id the account's unique id; a positive whole number
     * @param {string} username the username; surrounding spaces are removed
     * @param {string} password the plain-text password; must not be blank
     * @returns {Account} the new account
     * @throws {Error} if any argument is invalid (see the constructor and PasswordCredential.fromPassword)
     */
    static create(id, username, password) {
        return new Account(id, username, PasswordCredential.fromPassword(password));
    }

    /**
     * Checks a password attempt against this account's password.
     *
     * @param {string} candidate the password to check
     * @returns {boolean} true if candidate is this account's password
     */
    matchesPassword(candidate) {
        return this.credential.matches(candidate);
    }

    /**
     * Converts this account to plain data for saving. The password is included only as its hash.
     *
     * @returns {{id: number, username: string, credential: string}} the saved form of this account
     */
    toJSON() {
        return { id: this.id, username: this.username, credential: this.credential.encode() };
    }

    /**
     * Restores an account saved with toJSON().
     *
     * @param {{id: number, username: string, credential: string}} data the saved account
     * @returns {Account} the restored account
     * @throws {Error} if data is missing or any field is invalid
     */
    static fromJSON(data) {
        if (data === null || typeof data !== 'object') {
            throw new Error('Saved account data is required.');
        }
        return new Account(data.id, data.username, PasswordCredential.decode(data.credential));
    }
}

module.exports = { Account };

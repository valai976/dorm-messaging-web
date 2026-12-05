/**
 * Registration and login backed by a saved file, so accounts survive restarts.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { AccountRegistry } = require('./account-registry');

/**
 * Wraps an AccountRegistry and saves it after every change. Route handlers call
 * this instead of working with the registry or files directly.
 */
class AccountService {
    /**
     * Loads any saved accounts from the store.
     *
     * @param {{load: function(*): *, save: function(*): void}} store where accounts are saved, usually a JsonFileStore
     * @throws {Error} if store lacks load and save methods, or the saved accounts are invalid
     */
    constructor(store) {
        if (store === null || typeof store !== 'object'
                || typeof store.load !== 'function' || typeof store.save !== 'function') {
            throw new Error('An account store with load and save is required.');
        }
        this.store = store;
        this.registry = AccountRegistry.fromJSON(store.load([]));
    }

    /**
     * Registers a new account and saves it.
     *
     * @param {string} username the requested username
     * @param {string} password the password
     * @param {string} passwordConfirmation the password typed a second time; must match password
     * @returns {import('./account').Account} the new account
     * @throws {Error} if the passwords differ, a field is blank, or the username is taken; nothing is saved
     */
    register(username, password, passwordConfirmation) {
        if (password !== passwordConfirmation) {
            throw new Error('Passwords do not match.');
        }
        const account = this.registry.register(username, password);
        this.store.save(this.registry.toJSON());
        return account;
    }

    /**
     * Checks a username and password.
     *
     * @param {string} username the username entered
     * @param {string} password the password entered
     * @returns {import('./account').Account} the matching account
     * @throws {Error} "Username or password is incorrect." for any failed attempt
     */
    login(username, password) {
        return this.registry.login(username, password);
    }
}

module.exports = { AccountService };

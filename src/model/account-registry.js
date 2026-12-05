/**
 * The set of registered accounts, with registration and login
 * (ported from AccountRegistry.java and LoginService.java in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { Account } = require('./account');

/** Message shown for any failed login, so it never reveals whether a username exists. */
const LOGIN_FAILED_MESSAGE = 'Username or password is incorrect.';

/**
 * Holds every account, keyed by username. Usernames are unique and
 * case-sensitive; account ids are unique and assigned in increasing order.
 */
class AccountRegistry {
    /**
     * Creates an empty registry.
     */
    constructor() {
        this.accountsByUsername = new Map();
    }

    /**
     * Registers a new account with the next available id.
     *
     * @param {string} username the requested username; surrounding spaces are removed
     * @param {string} password the plain-text password; must not be blank
     * @returns {Account} the new account
     * @throws {Error} if username or password is blank, or the username is already taken
     */
    register(username, password) {
        const account = Account.create(this.nextId(), username, password);
        this.add(account);
        return account;
    }

    /**
     * Checks a username and password and returns the matching account.
     *
     * @param {string} username the username entered
     * @param {string} password the password entered
     * @returns {Account} the account the credentials belong to
     * @throws {Error} with the same message whether the username is unknown or the password is wrong
     */
    login(username, password) {
        const account = this.findByUsername(username);
        if (account === undefined || !account.matchesPassword(password)) {
            throw new Error(LOGIN_FAILED_MESSAGE);
        }
        return account;
    }

    /**
     * Looks up an account by username. Surrounding spaces in the argument are ignored.
     *
     * @param {string} username the username to look up
     * @returns {Account|undefined} the account, or undefined if there is none or username is blank
     */
    findByUsername(username) {
        if (typeof username !== 'string' || username.trim() === '') {
            return undefined;
        }
        return this.accountsByUsername.get(username.trim());
    }

    /**
     * Adds an existing account, such as one loaded from storage.
     *
     * @param {Account} account the account to add
     * @throws {Error} if account is not an Account, or its username or id is already registered
     */
    add(account) {
        if (!(account instanceof Account)) {
            throw new Error('An account is required.');
        }
        if (this.accountsByUsername.has(account.username)) {
            throw new Error('That username is already registered.');
        }
        if (this.getAccounts().some((existing) => existing.id === account.id)) {
            throw new Error('That account ID is already registered.');
        }
        this.accountsByUsername.set(account.username, account);
    }

    /**
     * Lists every registered account.
     *
     * @returns {Account[]} a new array of the accounts, in the order they were added
     */
    getAccounts() {
        return [...this.accountsByUsername.values()];
    }

    /**
     * Works out the id for the next new account.
     *
     * @returns {number} one more than the largest id in use, or 1 if there are no accounts
     */
    nextId() {
        return this.getAccounts().reduce((largest, account) => Math.max(largest, account.id), 0) + 1;
    }

    /**
     * Converts the registry to plain data for saving.
     *
     * @returns {Array<{id: number, username: string, credential: string}>} the saved form of every account
     */
    toJSON() {
        return this.getAccounts().map((account) => account.toJSON());
    }

    /**
     * Rebuilds a registry saved with toJSON().
     *
     * @param {Array<Object>} data the saved accounts
     * @returns {AccountRegistry} a registry holding those accounts
     * @throws {Error} if data is not an array, an entry is invalid, or usernames or ids repeat
     */
    static fromJSON(data) {
        if (!Array.isArray(data)) {
            throw new Error('Saved accounts must be a list.');
        }
        const registry = new AccountRegistry();
        data.forEach((savedAccount) => registry.add(Account.fromJSON(savedAccount)));
        return registry;
    }
}

module.exports = { AccountRegistry, LOGIN_FAILED_MESSAGE };

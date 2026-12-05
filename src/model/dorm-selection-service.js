/**
 * Remembers which dorm each resident chose, saved between restarts
 * (ported from DormService.java in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { requireDorm } = require('./dorms');

/**
 * Maps usernames to their chosen dorm id and saves the map after every change.
 */
class DormSelectionService {
    /**
     * Loads any saved selections from the store.
     *
     * @param {{load: function(*): *, save: function(*): void}} store where selections are saved, usually a JsonFileStore
     * @throws {Error} if store lacks load and save methods, or the saved data is not an object of valid dorm ids
     */
    constructor(store) {
        if (store === null || typeof store !== 'object'
                || typeof store.load !== 'function' || typeof store.save !== 'function') {
            throw new Error('A dorm selection store with load and save is required.');
        }
        const saved = store.load({});
        if (saved === null || typeof saved !== 'object' || Array.isArray(saved)) {
            throw new Error('Saved dorm selections must be an object.');
        }
        Object.values(saved).forEach(requireDorm);
        this.store = store;
        this.dormIdsByUsername = new Map(Object.entries(saved));
    }

    /**
     * Records a resident's dorm choice, replacing any earlier choice, and saves it.
     *
     * @param {string} username the logged-in resident
     * @param {string} dormId the chosen dorm's id
     * @returns {Readonly<{id: string, name: string}>} the chosen dorm
     * @throws {Error} if username is missing or blank, or dormId matches no dorm; nothing is saved
     */
    selectDorm(username, dormId) {
        requireUsername(username);
        const dorm = requireDorm(dormId);
        this.dormIdsByUsername.set(username, dorm.id);
        this.store.save(Object.fromEntries(this.dormIdsByUsername));
        return dorm;
    }

    /**
     * Finds the dorm a resident chose.
     *
     * @param {string} username the resident
     * @returns {Readonly<{id: string, name: string}>|undefined} their dorm, or undefined if they have not chosen one
     * @throws {Error} if username is missing or blank
     */
    getSelectedDorm(username) {
        requireUsername(username);
        const dormId = this.dormIdsByUsername.get(username);
        return dormId === undefined ? undefined : requireDorm(dormId);
    }
}

/**
 * Checks that a username was given.
 *
 * @param {*} username the value to check
 * @throws {Error} if username is not a non-blank string
 */
function requireUsername(username) {
    if (typeof username !== 'string' || username.trim() === '') {
        throw new Error('Please log in first.');
    }
}

module.exports = { DormSelectionService };

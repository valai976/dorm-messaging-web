/**
 * Posting and reading dorm messages, saved between restarts
 * (ported from MessageService.java in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { Message } = require('./message');
const { requireDorm } = require('./dorms');

/**
 * Holds every message and saves them after each new post.
 */
class MessageService {
    /**
     * Loads any saved messages from the store.
     *
     * @param {{load: function(*): *, save: function(*): void}} store where messages are saved, usually a JsonFileStore
     * @param {function(): Date} [clock] returns the current time; tests pass a fixed clock
     * @throws {Error} if store lacks load and save, clock is not a function, or saved messages are invalid
     */
    constructor(store, clock = () => new Date()) {
        requireStore(store);
        if (typeof clock !== 'function') {
            throw new Error('clock must be a function.');
        }
        const saved = store.load([]);
        if (!Array.isArray(saved)) {
            throw new Error('Saved messages must be a list.');
        }
        this.store = store;
        this.clock = clock;
        this.messages = saved.map((data) => Message.fromJSON(data));
    }

    /**
     * Posts a new message to a dorm and saves it.
     *
     * @param {string} authorUsername the logged-in resident posting it
     * @param {string} dormId the dorm to post to
     * @param {string} content the message text
     * @returns {Message} the new message, stamped with the current time
     * @throws {Error} if content or authorUsername is blank, or dormId matches no dorm; nothing is saved
     */
    postMessage(authorUsername, dormId, content) {
        const nextId = this.messages.reduce((largest, message) => Math.max(largest, message.id), 0) + 1;
        const message = new Message(nextId, authorUsername, dormId, content, this.clock());
        this.messages.push(message);
        this.store.save(this.messages.map((saved) => saved.toJSON()));
        return message;
    }

    /**
     * Lists a dorm's messages, newest first.
     *
     * @param {string} dormId the dorm
     * @returns {Message[]} a new array of the dorm's messages; empty if there are none
     * @throws {Error} if dormId matches no dorm
     */
    getMessagesForDorm(dormId) {
        requireDorm(dormId);
        return this.messages
            .filter((message) => message.dormId === dormId)
            .sort((first, second) => second.postedAt - first.postedAt || second.id - first.id);
    }

    /**
     * Finds a message, but only if it belongs to the given dorm, so residents
     * cannot open another dorm's conversations by changing the URL.
     *
     * @param {number} messageId the message's id
     * @param {string} dormId the dorm the resident is in
     * @returns {Message} the message
     * @throws {Error} "Message not found." if there is no such message in that dorm
     */
    getMessageInDorm(messageId, dormId) {
        const message = this.messages.find((candidate) => candidate.id === messageId && candidate.dormId === dormId);
        if (message === undefined) {
            throw new Error('Message not found.');
        }
        return message;
    }
}

/**
 * Checks that a store has load and save methods.
 *
 * @param {*} store the value to check
 * @throws {Error} if store is not an object with load and save functions
 */
function requireStore(store) {
    if (store === null || typeof store !== 'object'
            || typeof store.load !== 'function' || typeof store.save !== 'function') {
        throw new Error('A store with load and save is required.');
    }
}

module.exports = { MessageService, requireStore };

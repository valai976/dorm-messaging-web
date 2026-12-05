/**
 * Posting and reading replies, saved between restarts
 * (ported from ReplyService.java in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { Reply } = require('./reply');
const { requireStore } = require('./message-service');

/**
 * Holds every reply and saves them after each new reply.
 */
class ReplyService {
    /**
     * Loads any saved replies from the store.
     *
     * @param {{load: function(*): *, save: function(*): void}} store where replies are saved, usually a JsonFileStore
     * @param {import('./message-service').MessageService} messageService used to check that the message exists
     * @param {function(): Date} [clock] returns the current time; tests pass a fixed clock
     * @throws {Error} if store lacks load and save, messageService is missing, clock is not a function,
     *     or saved replies are invalid
     */
    constructor(store, messageService, clock = () => new Date()) {
        requireStore(store);
        if (messageService === null || typeof messageService !== 'object'
                || typeof messageService.getMessageInDorm !== 'function') {
            throw new Error('A message service is required.');
        }
        if (typeof clock !== 'function') {
            throw new Error('clock must be a function.');
        }
        const saved = store.load([]);
        if (!Array.isArray(saved)) {
            throw new Error('Saved replies must be a list.');
        }
        this.store = store;
        this.messageService = messageService;
        this.clock = clock;
        this.replies = saved.map((data) => Reply.fromJSON(data));
    }

    /**
     * Adds a reply to a message in the resident's dorm and saves it.
     *
     * @param {string} authorUsername the logged-in resident replying
     * @param {string} dormId the resident's dorm
     * @param {number} messageId the message being replied to
     * @param {string} content the reply text
     * @returns {Reply} the new reply, stamped with the current time
     * @throws {Error} if the message is not in that dorm, or content or authorUsername is blank; nothing is saved
     */
    postReply(authorUsername, dormId, messageId, content) {
        const message = this.messageService.getMessageInDorm(messageId, dormId);
        const nextId = this.replies.reduce((largest, reply) => Math.max(largest, reply.id), 0) + 1;
        const reply = new Reply(nextId, message.id, authorUsername, content, this.clock());
        this.replies.push(reply);
        this.store.save(this.replies.map((saved) => saved.toJSON()));
        return reply;
    }

    /**
     * Lists the replies to a message, oldest first, so the conversation reads top to bottom.
     *
     * @param {number} messageId the message
     * @returns {Reply[]} a new array of its replies; empty if there are none
     */
    getReplies(messageId) {
        return this.replies
            .filter((reply) => reply.messageId === messageId)
            .sort((first, second) => first.postedAt - second.postedAt || first.id - second.id);
    }

    /**
     * Counts the replies to a message, for showing in the feed.
     *
     * @param {number} messageId the message
     * @returns {number} how many replies it has
     */
    countReplies(messageId) {
        return this.replies.filter((reply) => reply.messageId === messageId).length;
    }
}

module.exports = { ReplyService };

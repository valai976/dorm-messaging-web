/**
 * A reply to a message (ported from Reply.java in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { requireText, requirePositiveId, requireDate } = require('./text');

/**
 * One reply in a message's conversation. Instances are immutable.
 */
class Reply {
    /**
     * @param {number} id the reply's unique id; a positive whole number
     * @param {number} messageId the id of the message being replied to; a positive whole number
     * @param {string} authorUsername the username of the resident who replied
     * @param {string} content the reply text; surrounding spaces are removed
     * @param {Date} postedAt when it was posted
     * @throws {Error} if either id is not a positive whole number, authorUsername or content is blank,
     *     or postedAt is not a valid Date
     */
    constructor(id, messageId, authorUsername, content, postedAt) {
        this.id = requirePositiveId(id, 'Reply ID must be a positive whole number.');
        this.messageId = requirePositiveId(messageId, 'A message to reply to is required.');
        this.authorUsername = requireText(authorUsername, 'An author is required.');
        this.content = requireText(content, 'Reply cannot be blank.');
        this.postedAt = requireDate(postedAt, 'A posting time is required.');
        Object.freeze(this);
    }

    /**
     * Converts this reply to plain data for saving.
     *
     * @returns {{id: number, messageId: number, authorUsername: string, content: string, postedAt: string}}
     *     the saved form, with postedAt as an ISO 8601 string
     */
    toJSON() {
        return {
            id: this.id,
            messageId: this.messageId,
            authorUsername: this.authorUsername,
            content: this.content,
            postedAt: this.postedAt.toISOString(),
        };
    }

    /**
     * Restores a reply saved with toJSON().
     *
     * @param {Object} data the saved reply
     * @returns {Reply} the restored reply
     * @throws {Error} if data is missing or any field is invalid
     */
    static fromJSON(data) {
        if (data === null || typeof data !== 'object') {
            throw new Error('Saved reply data is required.');
        }
        return new Reply(data.id, data.messageId, data.authorUsername, data.content, new Date(data.postedAt));
    }
}

module.exports = { Reply };

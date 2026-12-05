/**
 * A message posted to a dorm (ported from Message.java in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { requireDorm } = require('./dorms');
const { requireText, requirePositiveId, requireDate } = require('./text');

/**
 * One post in a dorm's feed. Instances are immutable.
 */
class Message {
    /**
     * @param {number} id the message's unique id; a positive whole number
     * @param {string} authorUsername the username of the resident who posted it
     * @param {string} dormId the id of the dorm it was posted to
     * @param {string} content the message text; surrounding spaces are removed
     * @param {Date} postedAt when it was posted
     * @throws {Error} if id is not a positive whole number, authorUsername or content is blank,
     *     dormId matches no dorm, or postedAt is not a valid Date
     */
    constructor(id, authorUsername, dormId, content, postedAt) {
        this.id = requirePositiveId(id, 'Message ID must be a positive whole number.');
        this.authorUsername = requireText(authorUsername, 'An author is required.');
        this.dormId = requireDorm(dormId).id;
        this.content = requireText(content, 'Message cannot be blank.');
        this.postedAt = requireDate(postedAt, 'A posting time is required.');
        Object.freeze(this);
    }

    /**
     * Converts this message to plain data for saving.
     *
     * @returns {{id: number, authorUsername: string, dormId: string, content: string, postedAt: string}}
     *     the saved form, with postedAt as an ISO 8601 string
     */
    toJSON() {
        return {
            id: this.id,
            authorUsername: this.authorUsername,
            dormId: this.dormId,
            content: this.content,
            postedAt: this.postedAt.toISOString(),
        };
    }

    /**
     * Restores a message saved with toJSON().
     *
     * @param {Object} data the saved message
     * @returns {Message} the restored message
     * @throws {Error} if data is missing or any field is invalid
     */
    static fromJSON(data) {
        if (data === null || typeof data !== 'object') {
            throw new Error('Saved message data is required.');
        }
        return new Message(data.id, data.authorUsername, data.dormId, data.content, new Date(data.postedAt));
    }
}

module.exports = { Message };

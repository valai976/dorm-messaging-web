/**
 * Shared checks for text typed into forms.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

/**
 * Checks that a value is text with at least one non-space character and returns it trimmed.
 *
 * @param {*} value the value to check
 * @param {string} errorMessage the message to throw when value is missing or blank
 * @returns {string} value with surrounding spaces removed
 * @throws {Error} with errorMessage if value is not a string or is blank
 */
function requireText(value, errorMessage) {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(errorMessage);
    }
    return value.trim();
}

/**
 * Checks that a value is a positive whole number, as used for ids.
 *
 * @param {*} value the value to check
 * @param {string} errorMessage the message to throw when value is not valid
 * @returns {number} value unchanged
 * @throws {Error} with errorMessage if value is not a positive whole number
 */
function requirePositiveId(value, errorMessage) {
    if (!Number.isInteger(value) || value <= 0) {
        throw new Error(errorMessage);
    }
    return value;
}

/**
 * Checks that a value is a real Date.
 *
 * @param {*} value the value to check
 * @param {string} errorMessage the message to throw when value is not valid
 * @returns {Date} a copy of value
 * @throws {Error} with errorMessage if value is not a Date or is an invalid date
 */
function requireDate(value, errorMessage) {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
        throw new Error(errorMessage);
    }
    return new Date(value.getTime());
}

module.exports = { requireText, requirePositiveId, requireDate };

/**
 * Formats posting times for display.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

/** Time zone used for displayed times; the campus is in Georgia (US Eastern). */
const DISPLAY_TIME_ZONE = 'America/New_York';

const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: DISPLAY_TIME_ZONE,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
});

/**
 * Formats a time in US Eastern time, whatever time zone the server runs in.
 *
 * @param {Date} date the time to format
 * @returns {string} the time, such as "Dec 4, 2026, 11:03 PM"
 * @throws {Error} if date is not a valid Date
 */
function formatTimestamp(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
        throw new Error('A valid date is required.');
    }
    return formatter.format(date);
}

module.exports = { formatTimestamp, DISPLAY_TIME_ZONE };

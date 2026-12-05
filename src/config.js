/**
 * Application configuration helpers.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;

/**
 * Determines the TCP port the web server should listen on.
 *
 * Reads the PORT variable from the given environment. Cloud hosts (AWS, Azure)
 * set PORT themselves, so the app must honor it; locally it falls back to 3000.
 *
 * @param {Object<string, string|undefined>} environment the environment variables to read, usually process.env
 * @returns {number} the port from PORT, or 3000 when PORT is not set or is blank
 * @throws {Error} if PORT is set but is not a whole number from 1 to 65535
 */
function resolvePort(environment) {
    if (environment === null || typeof environment !== 'object') {
        throw new Error('environment must be an object');
    }

    const rawPort = environment.PORT;
    if (rawPort === undefined || rawPort.trim() === '') {
        return DEFAULT_PORT;
    }

    const trimmedPort = rawPort.trim();
    if (!/^\d+$/.test(trimmedPort)) {
        throw new Error(`PORT must be a whole number, got "${rawPort}"`);
    }

    const port = Number(trimmedPort);
    if (port < 1 || port > MAX_PORT) {
        throw new Error(`PORT must be between 1 and ${MAX_PORT}, got ${port}`);
    }

    return port;
}

module.exports = { resolvePort, DEFAULT_PORT };

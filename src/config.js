/**
 * Application configuration helpers. Each reads one setting from the environment
 * so the same code runs locally, on VLab and in the cloud.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const crypto = require('node:crypto');
const path = require('node:path');

const DEFAULT_PORT = 3000;
const MAX_PORT = 65535;
const DEFAULT_DATA_FOLDER = 'data';

/**
 * Checks that the environment argument is an object.
 *
 * @param {*} environment the value to check
 * @throws {Error} if environment is not an object
 */
function requireEnvironment(environment) {
    if (environment === null || typeof environment !== 'object') {
        throw new Error('environment must be an object');
    }
}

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
    requireEnvironment(environment);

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

/**
 * Determines the folder where accounts, messages and replies are saved.
 *
 * @param {Object<string, string|undefined>} environment the environment variables to read, usually process.env
 * @param {string} projectRoot absolute path of the project folder, used for the default
 * @returns {string} the absolute path from DATA_DIR, or <projectRoot>/data when DATA_DIR is not set or is blank
 * @throws {Error} if environment is not an object
 */
function resolveDataFolder(environment, projectRoot) {
    requireEnvironment(environment);
    const rawFolder = environment.DATA_DIR;
    if (rawFolder === undefined || rawFolder.trim() === '') {
        return path.join(projectRoot, DEFAULT_DATA_FOLDER);
    }
    return path.resolve(rawFolder.trim());
}

/**
 * Determines the secret used to sign session cookies.
 *
 * Set SESSION_SECRET in the cloud so logins survive restarts. Without it a random
 * secret is made at startup, which is fine locally but logs everyone out on restart.
 *
 * @param {Object<string, string|undefined>} environment the environment variables to read, usually process.env
 * @returns {string} SESSION_SECRET if it is set and not blank, otherwise a new random secret
 * @throws {Error} if environment is not an object
 */
function resolveSessionSecret(environment) {
    requireEnvironment(environment);
    const secret = environment.SESSION_SECRET;
    if (secret === undefined || secret.trim() === '') {
        return crypto.randomBytes(32).toString('hex');
    }
    return secret;
}

module.exports = { resolvePort, resolveDataFolder, resolveSessionSecret, DEFAULT_PORT };

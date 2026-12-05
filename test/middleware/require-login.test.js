/**
 * Tests for the requireLogin middleware, using plain objects in place of Express.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { requireLogin, LOGIN_PATH } = require('../../src/middleware/require-login');

/**
 * Runs requireLogin with the given request and records what it did.
 *
 * @param {Object} request the fake request
 * @returns {{nextCalled: boolean, redirectedTo: string|null}} the outcome
 */
function runRequireLogin(request) {
    const outcome = { nextCalled: false, redirectedTo: null };
    const response = { redirect(location) { outcome.redirectedTo = location; } };
    requireLogin(request, response, () => { outcome.nextCalled = true; });
    return outcome;
}

describe('requireLogin', () => {
    it('continues when the session has a username', () => {
        assert.deepEqual(runRequireLogin({ session: { username: 'alex' } }), { nextCalled: true, redirectedTo: null });
    });

    it('redirects to the login page when nobody is logged in', () => {
        for (const request of [{}, { session: {} }, { session: { username: '' } }, { session: { username: 7 } }]) {
            assert.deepEqual(runRequireLogin(request), { nextCalled: false, redirectedTo: LOGIN_PATH });
        }
    });
});

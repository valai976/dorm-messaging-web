/**
 * Tests for the requireDormSelected middleware, using plain objects in place of Express.
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { requireDormSelected, DORM_PICKER_PATH } = require('../../src/middleware/require-dorm-selected');

const NORTH_HALL = { id: 'north-hall', name: 'North Hall' };
const fakeDormService = { getSelectedDorm: (username) => (username === 'alex' ? NORTH_HALL : undefined) };

/**
 * Runs the middleware for a logged-in user and records what it did.
 *
 * @param {string} username the logged-in user
 * @returns {{nextCalled: boolean, redirectedTo: string|null, locals: Object}} the outcome
 */
function runFor(username) {
    const outcome = { nextCalled: false, redirectedTo: null, locals: {} };
    const response = { locals: outcome.locals, redirect(location) { outcome.redirectedTo = location; } };
    requireDormSelected(fakeDormService)({ session: { username } }, response, () => { outcome.nextCalled = true; });
    return outcome;
}

describe('requireDormSelected', () => {
    it('rejects a missing or incomplete dorm selection service', () => {
        assert.throws(() => requireDormSelected(undefined), /dorm selection service is required/);
        assert.throws(() => requireDormSelected({}), /dorm selection service is required/);
    });

    it('continues and shares the dorm with views when the resident has one', () => {
        assert.deepEqual(runFor('alex'), { nextCalled: true, redirectedTo: null, locals: { dorm: NORTH_HALL } });
    });

    it('sends a resident without a dorm to the dorm picker', () => {
        assert.deepEqual(runFor('sam'), { nextCalled: false, redirectedTo: DORM_PICKER_PATH, locals: {} });
    });
});

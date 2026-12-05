/**
 * The dorm communities residents can join (ported from the Dorm enum in Project 1).
 *
 * AI assistance: initial version written with Claude (Anthropic), reviewed by the author.
 */

/**
 * Every dorm, in display order. Each has a URL-safe id and a display name.
 *
 * @type {ReadonlyArray<Readonly<{id: string, name: string}>>}
 */
const DORMS = Object.freeze([
    Object.freeze({ id: 'north-hall', name: 'North Hall' }),
    Object.freeze({ id: 'south-hall', name: 'South Hall' }),
    Object.freeze({ id: 'east-hall', name: 'East Hall' }),
]);

/**
 * Looks up a dorm by id.
 *
 * @param {string} dormId the dorm's id, such as "north-hall"
 * @returns {Readonly<{id: string, name: string}>} the matching dorm
 * @throws {Error} if dormId is missing or matches no dorm
 */
function requireDorm(dormId) {
    const dorm = DORMS.find((candidate) => candidate.id === dormId);
    if (dorm === undefined) {
        throw new Error('Please choose a dorm from the list.');
    }
    return dorm;
}

module.exports = { DORMS, requireDorm };
